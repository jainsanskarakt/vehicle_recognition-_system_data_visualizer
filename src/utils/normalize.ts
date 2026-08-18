const BRAND_ALIASES: Record<string, string> = {
  maruti: 'Maruti Suzuki',
  'maruti suzuki': 'Maruti Suzuki',
  suzuki: 'Maruti Suzuki',
  msil: 'Maruti Suzuki',
  hyundai: 'Hyundai',
  hyunday: 'Hyundai',
  hunday: 'Hyundai',
  tata: 'Tata Motors',
  'tata motors': 'Tata Motors',
  mahindra: 'Mahindra',
  'mahindra and mahindra': 'Mahindra',
  'mahindra & mahindra': 'Mahindra',
  toyota: 'Toyota',
  honda: 'Honda',
  kia: 'Kia',
  'kia motors': 'Kia',
  renault: 'Renault',
  skoda: 'Škoda',
  'skoda auto': 'Škoda',
  volkswagen: 'Volkswagen',
  vw: 'Volkswagen',
  ford: 'Ford',
  'ford india': 'Ford',
  nissan: 'Nissan',
  mg: 'MG',
  'mg motors': 'MG',
  'morris garages': 'MG',
  mercedes: 'Mercedes-Benz',
  'mercedes benz': 'Mercedes-Benz',
  benz: 'Mercedes-Benz',
  bmw: 'BMW',
  audi: 'Audi',
  landrover: 'Land Rover',
  'land rover': 'Land Rover',
  jaguar: 'Jaguar',
  jeep: 'Jeep',
  citroen: 'Citroën',
  datsun: 'Datsun',
  isuzu: 'Isuzu',
  force: 'Force Motors',
  'force motors': 'Force Motors',
  tvs: 'TVS',
  bajaj: 'Bajaj',
  royalenfield: 'Royal Enfield',
  'royal enfield': 'Royal Enfield',
  hero: 'Hero',
  yamaha: 'Yamaha',
  honda2w: 'Honda',
  suzuki2w: 'Maruti Suzuki',
};

const COLOR_ALIASES: Record<string, string> = {
  wht: 'White',
  white: 'White',
  pearl: 'White',
  black: 'Black',
  blk: 'Black',
  'graphite black': 'Black',
  silver: 'Silver',
  grey: 'Grey',
  gray: 'Grey',
  'metallic grey': 'Grey',
  'slate grey': 'Grey',
  red: 'Red',
  'fiery red': 'Red',
  maroon: 'Red',
  blue: 'Blue',
  'navy blue': 'Blue',
  'midnight blue': 'Blue',
  'royal blue': 'Blue',
  'metallic blue': 'Blue',
  green: 'Green',
  'emerald green': 'Green',
  'forest green': 'Green',
  yellow: 'Yellow',
  orange: 'Orange',
  'sunburst orange': 'Orange',
  brown: 'Brown',
  beige: 'Beige',
  champagne: 'Beige',
  gold: 'Gold',
  'copper gold': 'Gold',
  bronze: 'Bronze',
  purple: 'Purple',
  violet: 'Purple',
  maroonred: 'Red',
  darkblue: 'Blue',
  darkgrey: 'Grey',
  lightgrey: 'Grey',
  lghtgrey: 'Grey',
  metallic: 'Grey',
};

export const BRAND_LIST = [
  'Maruti Suzuki',
  'Hyundai',
  'Tata Motors',
  'Mahindra',
  'Toyota',
  'Honda',
  'Kia',
  'Renault',
  'Škoda',
  'Volkswagen',
  'Ford',
  'Nissan',
  'MG',
  'Mercedes-Benz',
  'BMW',
  'Audi',
  'Land Rover',
  'Jaguar',
  'Jeep',
  'Citroën',
] as const;

export const COLOR_LIST = [
  'White',
  'Black',
  'Silver',
  'Grey',
  'Red',
  'Blue',
  'Green',
  'Yellow',
  'Orange',
  'Brown',
  'Beige',
  'Gold',
  'Bronze',
  'Purple',
] as const;

export function normalizePlate(input: string): string {
  return input.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

export function normalizeBrand(raw: string | null | undefined): string {
  if (!raw) return 'Unknown';
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  return BRAND_ALIASES[cleaned] ?? capitalizeWords(raw.trim());
}

export function normalizeColor(raw: string | null | undefined): string {
  if (!raw) return 'Unknown';
  const withSpaces = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  const stripped = withSpaces.replace(/[^a-z]/g, '');
  return (
    COLOR_ALIASES[withSpaces] ??
    COLOR_ALIASES[stripped] ??
    capitalizeWords(raw.trim())
  );
}

export function capitalizeWords(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map((word) =>
      word.length > 1 ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : word.toUpperCase(),
    )
    .join(' ');
}

export function normalizeRecord(input: {
  plate_number: string;
  brand?: string | null;
  model?: string | null;
  color?: string | null;
  device_id?: string;
  captured_at?: string;
}): {
  plate_number: string;
  plate_prefix: string;
  brand: string;
  model: string | null;
  color: string;
  device_id: string;
  captured_at: string;
} {
  const plate = normalizePlate(input.plate_number);
  return {
    plate_number: plate,
    plate_prefix: plate.slice(0, 5),
    brand: normalizeBrand(input.brand),
    model: input.model ? capitalizeWords(input.model) : null,
    color: normalizeColor(input.color),
    device_id: input.device_id ?? 'DEV-001',
    captured_at: input.captured_at ?? new Date().toISOString(),
  };
}

export function fuzzyMatches(query: string, target: string): boolean {
  const q = query.toLowerCase().replace(/[^a-z]/g, '');
  const t = target.toLowerCase().replace(/[^a-z]/g, '');
  return q.length > 0 && t.includes(q);
}