import * as SQLite from 'expo-sqlite';
import type { RealtimeEvent, VehicleRecord } from '@/types';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('autopulse-cache.db').then(async (db) => {
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS cached_records (
          id TEXT PRIMARY KEY NOT NULL,
          org_id TEXT NOT NULL,
          device_id TEXT NOT NULL,
          brand TEXT NOT NULL,
          model TEXT,
          plate_number TEXT NOT NULL,
          plate_prefix TEXT NOT NULL,
          city TEXT,
          color TEXT NOT NULL,
          image_url TEXT,
          captured_at TEXT NOT NULL,
          synced_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_cached_captured ON cached_records (captured_at DESC);
        CREATE INDEX IF NOT EXISTS idx_cached_org ON cached_records (org_id);
        CREATE TABLE IF NOT EXISTS cache_meta (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT
        );
      `);
      return db;
    });
  }
  return dbPromise;
}

export async function cacheRecords(records: VehicleRecord[]): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    for (const r of records) {
      await db.runAsync(
        `INSERT INTO cached_records (id, org_id, device_id, brand, model, plate_number, plate_prefix, city, color, image_url, captured_at, synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           org_id = excluded.org_id,
           device_id = excluded.device_id,
           brand = excluded.brand,
           model = excluded.model,
           plate_number = excluded.plate_number,
           plate_prefix = excluded.plate_prefix,
           city = excluded.city,
           color = excluded.color,
           image_url = excluded.image_url,
           captured_at = excluded.captured_at,
           synced_at = excluded.synced_at`,
        r.id,
        r.org_id,
        r.device_id,
        r.brand,
        r.model,
        r.plate_number,
        r.plate_prefix,
        r.city,
        r.color,
        r.image_url,
        r.captured_at,
        r.synced_at,
      );
    }
  });
}

export async function getCachedRecords(): Promise<VehicleRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<VehicleRecord>('SELECT * FROM cached_records ORDER BY captured_at DESC');
  return rows;
}

export async function getCachedRecord(id: string): Promise<VehicleRecord | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<VehicleRecord>(
    'SELECT * FROM cached_records WHERE id = ?',
    id,
  );
  return row ?? null;
}

export async function applyRealtimeEvent(event: RealtimeEvent): Promise<void> {
  const db = await getDb();
  if (event.type === 'DELETE') {
    await db.runAsync('DELETE FROM cached_records WHERE id = ?', event.record.id);
    return;
  }
  await db.runAsync(
    `INSERT INTO cached_records (id, org_id, device_id, brand, model, plate_number, plate_prefix, city, color, image_url, captured_at, synced_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       org_id = excluded.org_id, device_id = excluded.device_id, brand = excluded.brand,
       model = excluded.model, plate_number = excluded.plate_number, plate_prefix = excluded.plate_prefix,
       city = excluded.city, color = excluded.color, image_url = excluded.image_url,
       captured_at = excluded.captured_at, synced_at = excluded.synced_at`,
    event.record.id,
    event.record.org_id,
    event.record.device_id,
    event.record.brand,
    event.record.model,
    event.record.plate_number,
    event.record.plate_prefix,
    event.record.city,
    event.record.color,
    event.record.image_url,
    event.record.captured_at,
    event.record.synced_at,
  );
}

export async function clearCache(): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM cached_records');
}

export async function setCacheMeta(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO cache_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    key,
    value,
  );
}

export async function getCacheMeta(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM cache_meta WHERE key = ?',
    key,
  );
  return row?.value ?? null;
}

export async function getCachedCount(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) as n FROM cached_records',
  );
  return row?.n ?? 0;
}