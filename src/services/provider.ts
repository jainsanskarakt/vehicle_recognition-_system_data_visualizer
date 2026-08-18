import type {
  AppSession,
  DeviceInfo,
  FilterOptions,
  OrgMember,
  RealtimeEvent,
  RecordsResult,
  VehicleQuery,
  VehicleRecord,
} from '@/types';
import { isSupabaseConfigured, supabase } from '@/services/supabase/client';
import { mockDb } from '@/services/mock/mockDb';
import { cacheRecords, applyRealtimeEvent, getCachedRecords, getCachedRecord } from '@/services/offlineCache';

export interface DataProvider {
  readonly mode: 'mock' | 'supabase';
  signIn(email: string, password: string): Promise<AppSession>;
  signUp(email: string, password: string, orgName: string): Promise<AppSession>;
  signInDemo(): Promise<AppSession>;
  signOut(): Promise<void>;
  restoreSession(): Promise<AppSession | null>;
  getRecords(query: VehicleQuery): Promise<RecordsResult>;
  getRecord(id: string): Promise<VehicleRecord | null>;
  getDevices(): Promise<DeviceInfo[]>;
  getFilterOptions(): Promise<FilterOptions>;
  subscribeRealtime(cb: (event: RealtimeEvent) => void): () => void;
  simulateIngest(): Promise<void>;
  setSimulationEnabled(enabled: boolean): Promise<void>;
  isSimulationEnabled(): Promise<boolean>;
  syncNow(): Promise<void>;
  clearLocalData(): Promise<void>;
}

const MockProvider: DataProvider = {
  mode: 'mock',

  async signIn(email, password) {
    return mockDb.signIn(email, password);
  },
  async signUp(email, password, orgName) {
    return mockDb.signUp(email, password, orgName);
  },
  async signInDemo() {
    return mockDb.signInDemo();
  },
  async signOut() {
    await mockDb.signOut();
  },
  async restoreSession() {
    return mockDb.restoreSession();
  },
  async getRecords(query) {
    const result = await mockDb.queryRecords(query);
    void cacheRecords(result.data);
    return result;
  },
  async getRecord(id) {
    const record = await mockDb.getRecord(id);
    if (!record) return getCachedRecord(id);
    return record;
  },
  async getDevices() {
    return mockDb.getDevices();
  },
  async getFilterOptions() {
    return mockDb.getFilterOptions();
  },
  subscribeRealtime(cb) {
    const unsubscribe = mockDb.emitter.subscribe((event) => {
      void applyRealtimeEvent(event);
      cb(event);
    });
    return () => {
      unsubscribe();
    };
  },
  async simulateIngest() {
    await mockDb.ingestRandomVehicle();
  },
  async setSimulationEnabled(enabled) {
    mockDb.setSimulationEnabled(enabled);
  },
  async isSimulationEnabled() {
    return mockDb.isSimulationEnabled();
  },
  async syncNow() {
    await mockDb.ingestRandomVehicle();
  },
  async clearLocalData() {
    await mockDb.clearLocalData();
  },
};

async function ensureOrgIdForUser(
  client: typeof supabase,
  userId: string,
  metadata: Record<string, unknown>,
): Promise<string> {
  if (!client) return '';
  const existing = metadata?.org_id as string | undefined;
  if (existing) return existing;
  const { data, error } = await client.rpc('create_org_for_user', {
    org_name: (metadata?.org_name as string) ?? 'My Organization',
  });
  const orgId = error ? '' : (data as string);
  if (orgId && userId) {
    await client.auth.updateUser({ data: { org_id: orgId } });
  }
  return orgId;
}

const SupabaseProvider: DataProvider = {
  mode: 'supabase',

  async signIn(email, password) {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) throw new Error(error?.message ?? 'Sign in failed.');
    const metadata = data.user.user_metadata ?? {};
    const orgId = await ensureOrgIdForUser(supabase, data.user.id, metadata);
    return {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      user: {
        id: data.user.id,
        email: data.user.email ?? email,
        profile: {
          id: '',
          user_id: data.user.id,
          org_id: orgId,
          org_name: (metadata?.org_name as string) ?? 'My Organization',
          role: ((metadata?.role as string) ?? 'admin') as OrgMember['role'],
        },
      },
    };
  },

  async signUp(email, password, orgName) {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { org_name: orgName } },
    });
    if (error || !data.user) throw new Error(error?.message ?? 'Sign up failed.');

    const metadata = data.user.user_metadata ?? {};
    let orgId = (metadata?.org_id as string) ?? '';

    if (data.session) {
      orgId = await ensureOrgIdForUser(supabase, data.user.id, { ...metadata, org_name: orgName });
    } else {
      // Email confirmation required — no session yet. The org is created
      // automatically on first sign-in via ensureOrgIdForUser().
      throw new Error('Account created! Check your email to confirm, then sign in.');
    }

    return {
      access_token: data.session?.access_token ?? '',
      refresh_token: data.session?.refresh_token ?? '',
      user: {
        id: data.user.id,
        email: data.user.email ?? email,
        profile: {
          id: '',
          user_id: data.user.id,
          org_id: orgId,
          org_name: orgName || 'My Organization',
          role: 'admin',
        },
      },
    };
  },

  async signInDemo() {
    throw new Error('Demo sign-in is only available in mock mode.');
  },

  async signOut() {
    await supabase?.auth.signOut();
  },

  async restoreSession() {
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    if (!session) return null;
    const metadata = session.user.user_metadata ?? {};
    const orgId = await ensureOrgIdForUser(supabase, session.user.id, metadata);
    return {
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      user: {
        id: session.user.id,
        email: session.user.email ?? '',
        profile: {
          id: '',
          user_id: session.user.id,
          org_id: orgId,
          org_name: (metadata?.org_name as string) ?? 'My Organization',
          role: ((metadata?.role as string) ?? 'admin') as OrgMember['role'],
        },
      },
    };
  },

  async getRecords(query) {
    if (!supabase) throw new Error('Supabase is not configured.');
    let builder = supabase
      .from('vehicle_records')
      .select('*', { count: 'exact' })
      .order(query.sortBy, { ascending: query.sortDir === 'asc', nullsFirst: false });

    if (query.search) {
      builder = builder.or(`plate_number.ilike.%${query.search}%,brand.ilike.%${query.search}%,model.ilike.%${query.search}%,city.ilike.%${query.search}%`);
    }
    if (query.brand) builder = builder.eq('brand', query.brand);
    if (query.color) builder = builder.eq('color', query.color);
    if (query.city) builder = builder.eq('city', query.city);
    if (query.deviceId) builder = builder.eq('device_id', query.deviceId);

    const { data, error, count } = await builder.range(0, 499);
    if (error) throw new Error(error.message);
    void cacheRecords((data ?? []) as VehicleRecord[]);
    return { data: (data ?? []) as VehicleRecord[], total: count ?? 0 };
  },

  async getRecord(id) {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.from('vehicle_records').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as VehicleRecord) ?? null;
  },

  async getDevices() {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.from('devices').select('*');
    if (error) throw new Error(error.message);
    return (data ?? []) as DeviceInfo[];
  },

  async getFilterOptions() {
    if (!supabase) throw new Error('Supabase is not configured.');
    const [brands, colors, cities, devices] = await Promise.all([
      supabase.from('vehicle_records').select('brand'),
      supabase.from('vehicle_records').select('color'),
      supabase.from('vehicle_records').select('city'),
      supabase.from('devices').select('*'),
    ]);
    const uniq = <T,>(rows: { [k: string]: T }[], key: string) =>
      [...new Set((rows ?? []).map((r) => r[key]).filter(Boolean))].sort() as string[];
    return {
      brands: uniq(brands.data ?? [], 'brand'),
      colors: uniq(colors.data ?? [], 'color'),
      cities: uniq(cities.data ?? [], 'city'),
      devices: (devices.data ?? []) as DeviceInfo[],
    };
  },

  subscribeRealtime(cb) {
    if (!supabase) return () => {};
    const channel = supabase
      .channel('vehicle-records-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'vehicle_records' },
        (payload) => {
          const record = payload.new as VehicleRecord;
          const type = (payload.eventType.toUpperCase() === 'DELETE' ? 'DELETE' : payload.eventType.toUpperCase() === 'UPDATE' ? 'UPDATE' : 'INSERT') as RealtimeEvent['type'];
          if (record) void applyRealtimeEvent({ type, record });
          cb({ type, record });
        },
      )
      .subscribe();
    return () => {
      if (supabase) void supabase.removeChannel(channel);
    };
  },

  async simulateIngest() {
    throw new Error('Manual ingest is only available in mock mode.');
  },
  async setSimulationEnabled() {},
  async isSimulationEnabled() {
    return false;
  },
  async syncNow() {
    if (!supabase) return;
    await supabase.auth.refreshSession();
  },
  async clearLocalData() {
    await supabase?.auth.signOut();
  },
};

export const provider: DataProvider = isSupabaseConfigured ? SupabaseProvider : MockProvider;

export async function getOfflineSnapshot(): Promise<VehicleRecord[]> {
  const cached = await getCachedRecords();
  return cached;
}

export { getCachedRecord as getCachedRecordById };

export function isMockMode(): boolean {
  return provider.mode === 'mock';
}