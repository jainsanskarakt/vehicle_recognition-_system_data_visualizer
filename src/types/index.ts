export interface VehicleRecord {
  id: string;
  org_id: string;
  device_id: string;
  brand: string;
  model: string | null;
  plate_number: string;
  plate_prefix: string;
  city: string | null;
  color: string;
  image_url: string | null;
  captured_at: string;
  synced_at: string;
}

export interface DeviceInfo {
  id: string;
  org_id: string;
  device_id: string;
  label: string;
  status: 'online' | 'offline';
  last_synced_at: string | null;
  last_heartbeat_at: string | null;
}

export interface OrgMember {
  id: string;
  user_id: string;
  org_id: string;
  org_name: string;
  role: 'admin' | 'viewer';
}

export interface AppUser {
  id: string;
  email: string;
  profile: OrgMember;
}

export interface AppSession {
  access_token: string;
  refresh_token: string;
  user: AppUser;
}

export interface FilterOptions {
  brands: string[];
  colors: string[];
  cities: string[];
  devices: DeviceInfo[];
}

export type SortKey = 'brand' | 'color' | 'city' | 'captured_at' | 'plate';
export type SortDirection = 'asc' | 'desc';

export interface VehicleQuery {
  search?: string;
  sortBy: SortKey;
  sortDir: SortDirection;
  brand?: string;
  color?: string;
  city?: string;
  deviceId?: string;
}

export type RealtimeChangeType = 'INSERT' | 'UPDATE' | 'DELETE';

export interface RealtimeEvent {
  type: RealtimeChangeType;
  record: VehicleRecord;
}

export interface RecordsResult {
  data: VehicleRecord[];
  total: number;
}

export interface VehicleFilterChip {
  key: 'brand' | 'color' | 'city' | 'device';
  label: string;
  value: string;
}
