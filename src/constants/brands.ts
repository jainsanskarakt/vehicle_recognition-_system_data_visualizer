import type { ColorValue } from 'react-native';

export const BRAND_COLORS: Record<string, { from: ColorValue; to: ColorValue }> = {
  'Maruti Suzuki': { from: '#1F4E9C', to: '#3E7BD6' },
  Hyundai: { from: '#002C5F', to: '#3E7BD6' },
  'Tata Motors': { from: '#1C3F94', to: '#4A6BD8' },
  Mahindra: { from: '#00415E', to: '#2B8FAC' },
  Toyota: { from: '#EB0A1E', to: '#FF6B4A' },
  Honda: { from: '#E31837', to: '#FF5A6E' },
  Kia: { from: '#05141F', to: '#3A5A78' },
  Renault: { from: '#FFC300', to: '#FFE066' },
  'Škoda': { from: '#4BA82E', to: '#7CD15C' },
  Volkswagen: { from: '#1C4B8F', to: '#3E7BD6' },
  Ford: { from: '#003478', to: '#3E7BD6' },
  Nissan: { from: '#C3002F', to: '#FF5A6E' },
  MG: { from: '#E31837', to: '#FF7A59' },
  'Mercedes-Benz': { from: '#242424', to: '#6B7280' },
  BMW: { from: '#1C69D4', to: '#4F9DFF' },
  Audi: { from: '#A51013', to: '#E0443D' },
  'Land Rover': { from: '#1A5C35', to: '#3E9C6A' },
  Jaguar: { from: '#0A0A0A', to: '#4B4B4B' },
  Jeep: { from: '#3A3A3A', to: '#6B6B6B' },
  Citroën: { from: '#1B3A6B', to: '#5B8CFF' },
  Unknown: { from: '#2A3344', to: '#5A6B8C' },
};

const FALLBACK_PALETTE: { from: ColorValue; to: ColorValue }[] = [
  { from: '#4F7CFF', to: '#8B5CF6' },
  { from: '#06B6D4', to: '#3B82F6' },
  { from: '#F59E0B', to: '#EF4444' },
  { from: '#10B981', to: '#84CC16' },
  { from: '#EC4899', to: '#8B5CF6' },
];

export function brandGradient(brand: string, index: number): { from: ColorValue; to: ColorValue } {
  return BRAND_COLORS[brand] ?? FALLBACK_PALETTE[index % FALLBACK_PALETTE.length]!;
}

export const COLOR_SWATCHES: Record<string, ColorValue> = {
  White: '#F4F6FB',
  Black: '#1A1D24',
  Silver: '#C7CCD6',
  Grey: '#8A93A6',
  Red: '#E0443D',
  Blue: '#3E7BD6',
  Green: '#2FA46B',
  Yellow: '#F2C94C',
  Orange: '#F08C32',
  Brown: '#8B5E3C',
  Beige: '#E8DCC8',
  Gold: '#D4AF37',
  Bronze: '#A97A54',
  Purple: '#8B5CF6',
  Unknown: '#68718A',
};

export function colorSwatch(color: string): ColorValue {
  return COLOR_SWATCHES[color] ?? COLOR_SWATCHES.Unknown!;
}

export const CITY_BADGE_COLORS = [
  { from: '#4F7CFF', to: '#8B5CF6' },
  { from: '#06B6D4', to: '#22D3EE' },
  { from: '#F59E0B', to: '#FBBF24' },
  { from: '#10B981', to: '#34D399' },
  { from: '#EC4899', to: '#F472B6' },
] as const;