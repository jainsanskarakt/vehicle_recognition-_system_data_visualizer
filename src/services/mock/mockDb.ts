import type {
  AppSession,
  AppUser,
  DeviceInfo,
  OrgMember,
  RealtimeEvent,
  RecordsResult,
  VehicleQuery,
  VehicleRecord,
} from '@/types';
import { SEED_DEVICES, SEED_ORG, SEED_USER, TOTAL_SEED_RECORDS, generateSeedRecords, randomRawCapture } from '@/data/seed';
import { loadJSON, removeItem, saveJSON, STORAGE_KEYS } from '@/services/storage';
import { Emitter } from '@/services/emitter';
import { mockHash, shortId, uuid } from '@/utils/id';
import { normalizeColor, normalizePlate, normalizeRecord } from '@/utils/normalize';
import { deriveCityShort } from '@/utils/plate';

const SEED_VERSION = '3';

interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  org_id: string;
  org_name: string;
  role: OrgMember['role'];
}

interface StoredDevice extends DeviceInfo {}

class MockDatabase {
  private records: VehicleRecord[] = [];
  private devices: DeviceInfo[] = [];
  private users: StoredUser[] = [];
  private sessionUserId: string | null = null;
  private realtime = new Emitter<RealtimeEvent>();
  private ingestionTimer: ReturnType<typeof setInterval> | null = null;
  private simulationEnabled = true;
  private loaded = false;
  private loadPromise: Promise<void> | null = null;

  get emitter() {
    return this.realtime;
  }

  async ensureLoaded(): Promise<void> {
    if (this.loaded) return;
    if (!this.loadPromise) {
      this.loadPromise = this.load();
    }
    return this.loadPromise;
  }

  private async load(): Promise<void> {
    const [seedVersion, storedRecords, storedDevices, storedUsers, storedSession, simEnabled] =
      await Promise.all([
        loadJSON<string>(STORAGE_KEYS.seedVersion),
        loadJSON<VehicleRecord[]>(STORAGE_KEYS.records),
        loadJSON<StoredDevice[]>(STORAGE_KEYS.devices),
        loadJSON<StoredUser[]>(STORAGE_KEYS.users),
        loadJSON<string>(STORAGE_KEYS.session),
        loadJSON<boolean>(STORAGE_KEYS.simulationEnabled),
      ]);

    this.records = storedRecords ?? [];
    this.devices = storedDevices ?? [];
    this.users = storedUsers ?? [];
    this.sessionUserId = storedSession ?? null;
    this.simulationEnabled = simEnabled ?? true;

    if (!seedVersion || seedVersion !== SEED_VERSION) {
      this.records = generateSeedRecords();
      await saveJSON(STORAGE_KEYS.records, this.records);
      await saveJSON(STORAGE_KEYS.seedVersion, SEED_VERSION);
    }

    if (this.devices.length === 0) {
      const now = Date.now();
      this.devices = SEED_DEVICES.map((d) => ({
        ...d,
        org_id: SEED_ORG.id,
        last_synced_at: new Date(now - 90_000).toISOString(),
        last_heartbeat_at: new Date(now - 30_000).toISOString(),
      }));
      await saveJSON(STORAGE_KEYS.devices, this.devices);
    }

    if (this.users.length === 0) {
      const hash = await mockHash(SEED_USER.password);
      this.users = [
        {
          id: SEED_USER.id,
          email: SEED_USER.email,
          passwordHash: hash,
          name: SEED_USER.name,
          org_id: SEED_ORG.id,
          org_name: SEED_ORG.name,
          role: 'admin',
        },
      ];
      await saveJSON(STORAGE_KEYS.users, this.users);
    }

    this.loaded = true;
    this.startSimulation();
  }

  private startSimulation(): void {
    if (this.ingestionTimer) {
      clearInterval(this.ingestionTimer);
      this.ingestionTimer = null;
    }
    if (!this.simulationEnabled) return;
    const fire = () => {
      void this.ingestRandomVehicle();
    };
    const tick = () => {
      const delay = 18_000 + Math.random() * 30_000;
      this.ingestionTimer = setTimeout(() => {
        fire();
        tick();
      }, delay);
    };
    tick();
  }

  setSimulationEnabled(enabled: boolean): void {
    this.simulationEnabled = enabled;
    void saveJSON(STORAGE_KEYS.simulationEnabled, enabled);
    this.startSimulation();
  }

  isSimulationEnabled(): boolean {
    return this.simulationEnabled;
  }

  async ingestRandomVehicle(): Promise<VehicleRecord> {
    await this.ensureLoaded();
    const base = randomRawCapture();
    const normalized = normalizePlate(base.plate);
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const plate = `${normalized.slice(0, -4)}${suffix}`;
    const device = this.devices[Math.floor(Math.random() * this.devices.length)]!;

    const record: VehicleRecord = {
      id: uuid(),
      org_id: this.users[0]?.org_id ?? SEED_ORG.id,
      device_id: device.device_id,
      brand: base.brand,
      model: base.model ?? null,
      plate_number: plate,
      plate_prefix: plate.slice(0, 5),
      city: deriveCityShort(plate),
      color: normalizeColor(base.color),
      image_url: null,
      captured_at: new Date().toISOString(),
      synced_at: new Date().toISOString(),
    };

    this.records = [record, ...this.records];
    await saveJSON(STORAGE_KEYS.records, this.records);
    this.realtime.emit({ type: 'INSERT', record });
    return record;
  }

  async queryRecords(query: VehicleQuery): Promise<RecordsResult> {
    await this.ensureLoaded();
    let rows = [...this.records];

    if (query.search) {
      const q = query.search.trim().toLowerCase();
      rows = rows.filter(
        (r) =>
          r.plate_number.toLowerCase().includes(q) ||
          r.brand.toLowerCase().includes(q) ||
          (r.model ?? '').toLowerCase().includes(q) ||
          (r.city ?? '').toLowerCase().includes(q) ||
          r.color.toLowerCase().includes(q),
      );
    }

    if (query.brand) rows = rows.filter((r) => r.brand === query.brand);
    if (query.color) rows = rows.filter((r) => r.color === query.color);
    if (query.city) rows = rows.filter((r) => r.city === query.city);
    if (query.deviceId) rows = rows.filter((r) => r.device_id === query.deviceId);

    const dir = query.sortDir === 'asc' ? 1 : -1;
    rows.sort((a, b) => {
      switch (query.sortBy) {
        case 'brand':
          return a.brand.localeCompare(b.brand) * dir;
        case 'color':
          return a.color.localeCompare(b.color) * dir;
        case 'city':
          return (a.city ?? '').localeCompare(b.city ?? '') * dir;
        case 'plate':
          return a.plate_number.localeCompare(b.plate_number) * dir;
        case 'captured_at':
        default:
          return a.captured_at.localeCompare(b.captured_at) * dir;
      }
    });

    return { data: rows, total: rows.length };
  }

  async getRecord(id: string): Promise<VehicleRecord | null> {
    await this.ensureLoaded();
    return this.records.find((r) => r.id === id) ?? null;
  }

  async getDevices(): Promise<DeviceInfo[]> {
    await this.ensureLoaded();
    return this.devices
      .map((d) => ({
        ...d,
        last_synced_at: d.last_synced_at ?? new Date(Date.now() - 60_000).toISOString(),
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  async getFilterOptions(): Promise<{ brands: string[]; colors: string[]; cities: string[]; devices: DeviceInfo[] }> {
    await this.ensureLoaded();
    const brands = [...new Set(this.records.map((r) => r.brand))].sort();
    const colors = [...new Set(this.records.map((r) => r.color))].sort();
    const cities = [...new Set(this.records.map((r) => r.city).filter(Boolean) as string[])].sort();
    return { brands, colors, cities, devices: await this.getDevices() };
  }

  async signUp(email: string, password: string, orgName: string): Promise<AppSession> {
    await this.ensureLoaded();
    const normalizedEmail = email.trim().toLowerCase();
    if (this.users.some((u) => u.email === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }
    const hash = await mockHash(password);
    const user: StoredUser = {
      id: shortId('user'),
      email: normalizedEmail,
      passwordHash: hash,
      name: normalizedEmail.split('@')[0] ?? 'Operator',
      org_id: shortId('org'),
      org_name: orgName.trim() || `${normalizedEmail.split('@')[0]} Org`,
      role: 'admin',
    };
    this.users = [...this.users, user];
    await saveJSON(STORAGE_KEYS.users, this.users);
    await saveJSON(STORAGE_KEYS.session, user.id);
    this.sessionUserId = user.id;
    return this.buildSession(user);
  }

  async signIn(email: string, password: string): Promise<AppSession> {
    await this.ensureLoaded();
    const normalizedEmail = email.trim().toLowerCase();
    const user = this.users.find((u) => u.email === normalizedEmail);
    if (!user) throw new Error('No account found for this email.');
    const hash = await mockHash(password);
    if (hash !== user.passwordHash) throw new Error('Incorrect password. Please try again.');
    await saveJSON(STORAGE_KEYS.session, user.id);
    this.sessionUserId = user.id;
    return this.buildSession(user);
  }

  async signInDemo(): Promise<AppSession> {
    await this.ensureLoaded();
    const user = this.users.find((u) => u.email === SEED_USER.email);
    if (!user) throw new Error('Demo account unavailable.');
    await saveJSON(STORAGE_KEYS.session, user.id);
    this.sessionUserId = user.id;
    return this.buildSession(user);
  }

  async signOut(): Promise<void> {
    await this.ensureLoaded();
    this.sessionUserId = null;
    await removeItem(STORAGE_KEYS.session);
  }

  async restoreSession(): Promise<AppSession | null> {
    await this.ensureLoaded();
    if (!this.sessionUserId) return null;
    const user = this.users.find((u) => u.id === this.sessionUserId);
    if (!user) return null;
    return this.buildSession(user);
  }

  private buildSession(user: StoredUser): AppSession {
    const profile: OrgMember = {
      id: shortId('member'),
      user_id: user.id,
      org_id: user.org_id,
      org_name: user.org_name,
      role: user.role,
    };
    const appUser: AppUser = { id: user.id, email: user.email, profile };
    return {
      access_token: `mock.${user.id}.${Date.now()}`,
      refresh_token: `mockr.${user.id}.${Date.now()}`,
      user: appUser,
    };
  }

  getRecordCount(): number {
    return this.records.length;
  }

  getSeedCount(): number {
    return TOTAL_SEED_RECORDS;
  }

  async clearLocalData(): Promise<void> {
    this.loaded = false;
    this.loadPromise = null;
    this.records = [];
    this.devices = [];
    this.users = [];
    this.sessionUserId = null;
    await Promise.all([
      removeItem(STORAGE_KEYS.records),
      removeItem(STORAGE_KEYS.devices),
      removeItem(STORAGE_KEYS.users),
      removeItem(STORAGE_KEYS.session),
      removeItem(STORAGE_KEYS.seedVersion),
    ]);
    await this.ensureLoaded();
  }
}

export const mockDb = new MockDatabase();

export function normalizeForIngest(input: {
  plate_number: string;
  brand?: string | null;
  model?: string | null;
  color?: string | null;
  device_id?: string;
  captured_at?: string;
}) {
  return normalizeRecord(input);
}

export function getFilterDistinct(records: VehicleRecord[]) {
  return {
    brands: [...new Set(records.map((r) => r.brand))].sort(),
    colors: [...new Set(records.map((r) => r.color))].sort(),
    cities: [...new Set(records.map((r) => r.city).filter(Boolean) as string[])].sort(),
  };
}