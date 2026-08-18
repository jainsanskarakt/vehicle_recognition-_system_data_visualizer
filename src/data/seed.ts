import { normalizeBrand, normalizeColor } from '@/utils/normalize';
import { deriveCityShort } from '@/utils/plate';
import type { VehicleRecord, DeviceInfo } from '@/types';

export const SEED_ORG = {
  id: 'org-demo-001',
  name: 'AutoPulse Demo HQ',
};

export const SEED_USER = {
  id: 'user-demo-001',
  email: 'demo@autopulse.app',
  password: 'demo1234',
  name: 'Demo Operator',
};

export const SEED_DEVICES: Omit<DeviceInfo, 'org_id'>[] = [
  { id: 'dev-001', device_id: 'CAM-01', label: 'Gate 1 · Entry', status: 'online', last_synced_at: null, last_heartbeat_at: null },
  { id: 'dev-002', device_id: 'CAM-02', label: 'Gate 2 · Exit', status: 'online', last_synced_at: null, last_heartbeat_at: null },
  { id: 'dev-003', device_id: 'CAM-03', label: 'Parking Level B', status: 'offline', last_synced_at: null, last_heartbeat_at: null },
];

interface RawCapture {
  plate: string;
  brand: string;
  model?: string;
  color: string;
}

const RAW_CAPTURES: RawCapture[] = [
  { plate: 'MH 12 AB 1234', brand: 'Hyundai', model: 'Creta', color: 'White' },
  { plate: 'DL08 CA 4521', brand: 'Maruti Suzuki', model: 'Swift', color: 'Silver' },
  { plate: 'KA01 ML 9007', brand: 'Tata Motors', model: 'Nexon', color: 'Blue' },
  { plate: 'MH12 DE 7788', brand: 'Mahindra', model: 'XUV700', color: 'Black' },
  { plate: 'TS09 ER 2210', brand: 'Kia', model: 'Seltos', color: 'White' },
  { plate: 'GJ01 FG 6543', brand: 'Hyundai', model: 'i20', color: 'Red' },
  { plate: 'TN09 HT 3344', brand: 'Honda', model: 'City', color: 'Grey' },
  { plate: 'UP32 JK 1099', brand: 'Toyota', model: 'Fortuner', color: 'White' },
  { plate: 'MH02 KL 5566', brand: 'Maruti Suzuki', model: 'Baleno', color: 'Blue' },
  { plate: 'KA03 MN 8877', brand: 'Tata Motors', model: 'Punch', color: 'Orange' },
  { plate: 'DL01 OP 2345', brand: 'Mercedes-Benz', model: 'GLA', color: 'Black' },
  { plate: 'MH04 QR 6789', brand: 'BMW', model: 'X1', color: 'White' },
  { plate: 'RJ14 ST 4412', brand: 'Mahindra', model: 'Thar', color: 'Green' },
  { plate: 'KA04 UV 3321', brand: 'MG', model: 'Astor', color: 'Silver' },
  { plate: 'TN38 WX 9087', brand: 'Renault', model: 'Kiger', color: 'Red' },
  { plate: 'GJ05 YZ 5566', brand: 'Škoda', model: 'Slavia', color: 'White' },
  { plate: 'HR26 AC 7700', brand: 'Volkswagen', model: 'Taigun', color: 'Grey' },
  { plate: 'WB01 BD 9090', brand: 'Hyundai', model: 'Verna', color: 'Black' },
  { plate: 'MH12 CE 1122', brand: 'Ford', model: 'Ecosport', color: 'White' },
  { plate: 'KL07 DF 6655', brand: 'Nissan', model: 'Magnite', color: 'Blue' },
  { plate: 'PB10 EG 8878', brand: 'Audi', model: 'Q3', color: 'White' },
  { plate: 'AP16 FH 4466', brand: 'Land Rover', model: 'Range Rover', color: 'Black' },
  { plate: 'MH15 GJ 8899', brand: 'Jeep', model: 'Compass', color: 'Grey' },
  { plate: 'KA09 HK 1230', brand: 'Tata Motors', model: 'Harrier', color: 'White' },
  { plate: 'DL02 IL 9001', brand: 'Jaguar', model: 'XF', color: 'Black' },
  { plate: 'TS08 JM 5544', brand: 'Kia', model: 'Sonet', color: 'Red' },
  { plate: 'GJ06 KN 3322', brand: 'Honda', model: 'Amaze', color: 'White' },
  { plate: 'MH31 LO 7777', brand: 'Toyota', model: 'Innova Crysta', color: 'Silver' },
  { plate: 'UP78 MP 9887', brand: 'Maruti Suzuki', model: 'Brezza', color: 'Blue' },
  { plate: 'KA02 NQ 6544', brand: 'Hyundai', model: 'Venue', color: 'White' },
  { plate: 'TN09 OR 2211', brand: 'Citroën', model: 'C3', color: 'Orange' },
  { plate: 'MH03 PQ 9034', brand: 'BMW', model: '3 Series', color: 'Blue' },
  { plate: 'RJ19 RT 5560', brand: 'Mahindra', model: 'Scorpio-N', color: 'Black' },
  { plate: 'KL11 SU 7733', brand: 'Volkswagen', model: 'Virtus', color: 'Red' },
  { plate: 'PB02 TV 9081', brand: 'Maruti Suzuki', model: 'WagonR', color: 'Grey' },
  { plate: 'WB02 UW 4411', brand: 'Tata Motors', model: 'Tiago', color: 'White' },
  { plate: 'KA01 VX 2288', brand: 'MG', model: 'Hector', color: 'Black' },
  { plate: 'DL08 WZ 6742', brand: 'Mercedes-Benz', model: 'C-Class', color: 'Silver' },
  { plate: 'TS09 XA 3377', brand: 'Hyundai', model: 'Grand i10', color: 'White' },
  { plate: 'UP14 YB 0099', brand: 'Renault', model: 'Triber', color: 'Grey' },
  { plate: 'MH12 ZC 5543', brand: 'Honda', model: 'Elevate', color: 'Black' },
  { plate: 'GJ01 AD 9088', brand: 'Mahindra', model: 'Bolero', color: 'White' },
  { plate: 'KA03 BE 1190', brand: 'Tata Motors', model: 'Curvv', color: 'Red' },
  { plate: 'TN58 CF 2288', brand: 'Toyota', model: 'Camry', color: 'Black' },
  { plate: 'DL01 DG 6677', brand: 'Audi', model: 'A4', color: 'White' },
  { plate: 'MH04 EH 9087', brand: 'Kia', model: 'Carens', color: 'Silver' },
  { plate: 'KA19 FJ 4432', brand: 'Hyundai', model: 'Alcazar', color: 'Grey' },
  { plate: 'RJ14 GK 7780', brand: 'Maruti Suzuki', model: 'Ertiga', color: 'White' },
  { plate: 'TS07 HL 9021', brand: 'Ford', model: 'Endeavour', color: 'Black' },
];

function hashPlate(plate: string): number {
  let hash = 0;
  for (let i = 0; i < plate.length; i++) hash = (hash * 31 + plate.charCodeAt(i)) >>> 0;
  return hash;
}

export function generateSeedRecords(now = Date.now()): VehicleRecord[] {
  const records: VehicleRecord[] = [];
  const count = RAW_CAPTURES.length;

  RAW_CAPTURES.forEach((capture, index) => {
    const h = hashPlate(capture.plate);
    const minutesAgo = 15 + ((h % 43200) % 43200);
    const device = SEED_DEVICES[index % SEED_DEVICES.length]!;
    const captured = new Date(now - minutesAgo * 60_000);

    const normalizedPlate = capture.plate.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    records.push({
      id: `rec-${(h % 900000) + 100000}-${index}`,
      org_id: SEED_ORG.id,
      device_id: device.device_id,
      brand: normalizeBrand(capture.brand),
      model: capture.model ?? null,
      plate_number: normalizedPlate,
      plate_prefix: normalizedPlate.slice(0, 5),
      city: deriveCityShort(normalizedPlate),
      color: normalizeColor(capture.color),
      image_url: null,
      captured_at: captured.toISOString(),
      synced_at: new Date(captured.getTime() + 5_000).toISOString(),
    });
  });

  return records.sort((a, b) => b.captured_at.localeCompare(a.captured_at));
}

export function randomRawCapture(): RawCapture {
  const pool = RAW_CAPTURES;
  return pool[Math.floor(Math.random() * pool.length)]!;
}

export const TOTAL_SEED_RECORDS = RAW_CAPTURES.length;