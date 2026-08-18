import { Platform } from 'react-native';

export const colors = {
  bg: '#05060B',
  bgElevated: '#0A0D15',
  surface: '#0D1119',
  surface2: '#121726',
  card: 'rgba(255,255,255,0.055)',
  cardPressed: 'rgba(255,255,255,0.09)',
  border: 'rgba(255,255,255,0.09)',
  borderStrong: 'rgba(255,255,255,0.16)',
  text: '#F2F5FC',
  textSecondary: '#A6AFC4',
  textMuted: '#68718A',
  primary: '#5B8CFF',
  primarySoft: 'rgba(91,140,255,0.16)',
  secondary: '#8B5CF6',
  secondarySoft: 'rgba(139,92,246,0.16)',
  accent: '#22D3EE',
  accentSoft: 'rgba(34,211,238,0.14)',
  success: '#34D399',
  successSoft: 'rgba(52,211,153,0.14)',
  warning: '#FBBF24',
  warningSoft: 'rgba(251,191,36,0.14)',
  danger: '#F87171',
  dangerSoft: 'rgba(248,113,113,0.14)',
  transparent: 'transparent',
} as const;

export const gradients = {
  brand: ['#4F7CFF', '#8B5CF6', '#22D3EE'] as const,
  brandStrong: ['#3B6BFF', '#7C4DFF'] as const,
  success: ['#10B981', '#34D399'] as const,
  warning: ['#F59E0B', '#FBBF24'] as const,
  danger: ['#EF4444', '#F87171'] as const,
  card: ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.02)'] as const,
  glow: ['rgba(91,140,255,0.28)', 'rgba(139,92,246,0.16)', 'transparent'] as const,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  xxl: 28,
  full: 999,
} as const;

export const typography = {
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  h1: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  h2: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  h3: {
    fontSize: 15,
    fontWeight: '600',
  },
  body: {
    fontSize: 15,
    fontWeight: '400',
  },
  bodySmall: {
    fontSize: 13,
    fontWeight: '400',
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
  },
  caption2: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  plate: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 2,
  },
} as const;

export const shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
    },
    android: {
      elevation: 6,
    },
    default: {},
  }),
  float: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.5,
      shadowRadius: 20,
    },
    android: {
      elevation: 12,
    },
    default: {},
  }),
} as const;

export const fontFamily = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

export const fontFamilyMono = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export type ThemeColors = typeof colors;