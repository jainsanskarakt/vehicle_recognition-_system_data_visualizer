import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, typography } from '@/theme';

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  accent?: string;
  soft?: string;
}

export function StatCard({ icon, label, value, accent = colors.primary, soft = colors.primarySoft }: StatCardProps) {
  return (
    <View style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: soft }]}>
        <Ionicons name={icon} size={16} color={accent} />
      </View>
      <Text style={[styles.value, { color: accent }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

export function LiveBadge({ active }: { active: boolean }) {
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 1400 }), -1, false);
  }, [pulse]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: 1 - pulse.value,
    transform: [{ scale: 0.7 + pulse.value * 0.7 }],
  }));

  return (
    <View style={[styles.badge, active ? styles.badgeActive : styles.badgeIdle]}>
      <View style={styles.pulseWrap}>
        <View style={[styles.dot, { backgroundColor: active ? colors.accent : colors.textMuted }]} />
        {active ? <Animated.View style={[styles.ring, ringStyle]} /> : null}
      </View>
      <Text style={[styles.badgeText, { color: active ? colors.accent : colors.textSecondary }]}>
        {active ? 'Live' : 'Offline'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 12,
    gap: 6,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    ...typography.h2,
    fontSize: 20,
  },
  label: {
    ...typography.caption2,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  badgeActive: {
    backgroundColor: colors.accentSoft,
    borderColor: 'rgba(34,211,238,0.3)',
  },
  badgeIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  pulseWrap: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  ring: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  badgeText: {
    ...typography.caption,
    fontWeight: '800',
  },
});