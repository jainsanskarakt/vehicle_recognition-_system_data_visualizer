// Edge Function: Google Sheet → Supabase sync
//
// This function reads new rows from the Google Sheet that the embedded
// camera system writes to, normalizes them, and upserts them into
// `vehicle_records` using the service role key.
//
// Schedule it with pg_cron (see supabase/cron.sql) or an external
// cron trigger (e.g. every 1–5 minutes).
//
// Required secrets (Supabase Edge Function secrets):
//   GOOGLE_SERVICE_ACCOUNT_JSON  — full service account key JSON
//   GOOGLE_SHEET_ID              — spreadsheet id
//   GOOGLE_SHEET_RANGE           — e.g. "Sheet1!A2:F1000"
//
// Sheet columns (A–F): brand, model, plate_number, color, device_id, captured_at

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Keep normalization in sync with src/utils/normalize.ts.
const BRAND_ALIASES: Record<string, string> = {
  maruti: 'Maruti Suzuki', hyundai: 'Hyundai', tata: 'Tata Motors',
  mahindra: 'Mahindra', toyota: 'Toyota', honda: 'Honda', kia: 'Kia',
  renault: 'Renault', skoda: 'Škoda', volkswagen: 'Volkswagen', ford: 'Ford',
  nissan: 'Nissan', mg: 'MG', benz: 'Mercedes-Benz', bmw: 'BMW', audi: 'Audi',
};

const COLOR_ALIASES: Record<string, string> = {
  wht: 'White', white: 'White', blk: 'Black', black: 'Black', silver: 'Silver',
  grey: 'Grey', gray: 'Grey', red: 'Red', maroon: 'Red', blue: 'Blue',
  green: 'Green', yellow: 'Yellow', orange: 'Orange', brown: 'Brown',
};

const normalizePlate = (v: string) => v.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
const norm = (aliases: Record<string, string>, v: string) =>
  aliases[v.trim().toLowerCase()] ?? v.trim().replace(/\b\w/g, (c) => c.toUpperCase());

// Static India RTO prefix → city lookup (subset; extend as needed).
const RTO_CITY: Record<string, string> = {
  MH01: 'Mumbai', MH02: 'Mumbai', MH03: 'Mumbai', MH04: 'Thane', MH12: 'Pune',
  DL01: 'New Delhi', DL08: 'New Delhi', KA01: 'Bengaluru', KA02: 'Bengaluru',
  TN01: 'Chennai', TN09: 'Chennai', TS07: 'Hyderabad', TS08: 'Hyderabad', TS09: 'Hyderabad',
  GJ01: 'Ahmedabad', GJ05: 'Surat', UP32: 'Lucknow', UP16: 'Noida', WB01: 'Kolkata',
  RJ14: 'Jaipur', KL07: 'Kochi', HR26: 'Gurugram', PB10: 'Ludhiana',
};

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const authHeader = req.headers.get('authorization') ?? '';
  const CRON_SECRET = Deno.env.get('CRON_SECRET');
  if (!CRON_SECRET || authHeader !== `Bearer ${CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const sheetId = Deno.env.get('GOOGLE_SHEET_ID');
  const sheetRange = Deno.env.get('GOOGLE_SHEET_RANGE') ?? 'Sheet1!A2:F1000';
  if (!sheetId) return new Response('GOOGLE_SHEET_ID not set', { status: 500 });

  try {
    // 1. Read new rows from the Sheet (drive.googleapis.com via service account).
    const sheetRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${sheetRange}`,
      { headers: { Authorization: `Bearer ${await getAccessToken()}` } },
    );
    if (!sheetRes.ok) throw new Error(`Sheets API ${sheetRes.status}`);

    const body = await sheetRes.json();
    const rows: string[][] = body.values ?? [];

    // 2. Track the last synced row pointer to avoid re-inserts.
    const { data: state } = await supabase
      .from('sync_state')
      .select('last_row_index, org_id')
      .eq('source', 'google_sheet')
      .maybeSingle();

    const lastIndex = state?.last_row_index ?? 0;
    const orgId = state?.org_id ?? (await getFirstOrgId(supabase));

    const errors: unknown[] = [];
    let synced = 0;

    // 3. Upsert new rows.
    for (let i = lastIndex; i < rows.length; i++) {
      const [brand, model, plate, color, deviceId, capturedAt] = rows[i]!;
      try {
        const plateNumber = normalizePlate(plate ?? '');
        if (!plateNumber) {
          errors.push({ row: i + 1, reason: 'empty plate' });
          continue;
        }
        const prefix = plateNumber.slice(0, 5);
        const city = RTO_CITY[prefix.slice(0, 4)] ?? null;

        const { error } = await supabase.from('vehicle_records').upsert({
          org_id: orgId,
          device_id: deviceId?.trim() || 'CAM-01',
          brand: norm(BRAND_ALIASES, brand ?? 'Unknown'),
          model: model?.trim() || null,
          plate_number: plateNumber,
          city,
          color: norm(COLOR_ALIASES, color ?? 'Unknown'),
          captured_at: capturedAt ? new Date(capturedAt).toISOString() : new Date().toISOString(),
        }, { onConflict: 'org_id,plate_number', ignoreDuplicates: false });

        if (error) throw error;
        synced++;
      } catch (e) {
        errors.push({ row: i + 1, reason: String(e) });
      }
    }

    // 4. Persist the pointer — only advance past a fully-clean run so
    //    failed rows get retried next time.
    await supabase.from('sync_state').upsert({
      org_id: orgId,
      source: 'google_sheet',
      last_row_index: errors.length === 0 ? rows.length : lastIndex,
      last_synced_at: new Date().toISOString(),
    }, { onConflict: 'org_id,source' });

    // 5. Touch device heartbeat.
    await supabase.from('devices')
      .update({ last_synced_at: new Date().toISOString(), status: 'online' })
      .eq('device_id', 'CAM-01');

    return new Response(JSON.stringify({ ok: true, synced, errors }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500 });
  }
});

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token;
  }
  const svc = JSON.parse(Deno.env.get('GOOGLE_SERVICE_ACCOUNT_JSON')!);
  const now = Math.floor(Date.now() / 1000);
  const header = btoa(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({
    iss: svc.client_email,
    scope: 'https://www.googleapis.com/auth/spreadsheets.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now,
  }));
  const unsigned = `${header}.${payload}`;
  const key = await crypto.subtle.importKey(
    'pkcs8', pemToDer(svc.private_key), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'],
  );
  const signature = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned)));
  const jwt = `${unsigned}.${btoa(String.fromCharCode(...signature))}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  });
  const data = await res.json();
  cachedToken = { token: data.access_token, expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000 };
  return data.access_token;
}

function pemToDer(pem: string): ArrayBuffer {
  const body = pem.replace(/-----[A-Z ]+-----/g, '').replace(/\s/g, '');
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer as ArrayBuffer;
}

async function getFirstOrgId(supabase: any): Promise<string> {
  const { data } = await supabase.from('organizations').select('id').limit(1).single();
  if (!data) throw new Error('No organization found; seed one first.');
  return data.id;
}