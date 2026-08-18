import { StyleSheet, View, type ViewStyle } from 'react-native';
import { colors, radius } from '@/theme';

interface StatusPillProps {
  tone: 'online' | 'offline' | 'live' | 'neutral';
  label: string;
  style?: ViewStyle;
}

const TONES = {
  online: { bg: colors.successSoft, fg: colors.success, dot: colors.success },
  offline: { bg: colors.dangerSoft, fg: colors.danger, dot: colors.danger },
  live: { bg: colors.accentSoft, fg: colors.accent, dot: colors.accent },
  neutral: { bg: colors.surface2, fg: colors.textSecondary, dot: colors.textMuted },
} as const;

export function StatusPill({ tone, label, style }: StatusPillProps) {
  const t = TONES[tone];
  return (
    <View style={[styles.base, { backgroundColor: t.bg }, style]}>
      <View style={[styles.dot, { backgroundColor: t.dot }]} />
      <Text style={[styles.label, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
});

import { Text } from 'react-native';