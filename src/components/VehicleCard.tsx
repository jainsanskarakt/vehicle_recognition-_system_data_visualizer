import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { brandGradient, colorSwatch } from '@/constants/brands';
import { colors, fontFamilyMono, radius, shadows, typography } from '@/theme';
import { relativeLabel } from '@/utils/format';
import type { VehicleRecord } from '@/types';

interface VehicleCardProps {
  record: VehicleRecord;
  index?: number;
  onPress?: (record: VehicleRecord) => void;
}

export function VehicleCard({ record, index = 0, onPress }: VehicleCardProps) {
  const gradient = brandGradient(record.brand, index);

  return (
    <Pressable
      onPress={() => onPress?.(record)}
      style={({ pressed }) => [shadows.card, pressed && styles.pressed]}
    >
      <LinearGradient colors={['rgba(255,255,255,0.075)', 'rgba(255,255,255,0.02)']} style={styles.card}>
        <View style={styles.top}>
          <View style={[styles.avatar, { backgroundColor: gradient.to as string }]}>
            <Text style={styles.avatarLetter}>{record.brand.charAt(0)}</Text>
            <LinearGradient
              colors={[gradient.from, gradient.to]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </View>

          <View style={styles.info}>
            <Text style={styles.brand} numberOfLines={1}>
              {record.brand} {record.model ? <Text style={styles.model}>· {record.model}</Text> : null}
            </Text>
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Ionicons name="location-outline" size={13} color={colors.textMuted} />
                <Text style={styles.metaText} numberOfLines={1}>
                  {record.city ?? 'Unknown city'}
                </Text>
              </View>
              <View style={styles.metaDot} />
              <View style={styles.metaItem}>
                <View style={[styles.colorDot, { backgroundColor: colorSwatch(record.color) as string }]} />
                <Text style={styles.metaText}>{record.color}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.time}>{relativeLabel(record.captured_at)}</Text>
        </View>

        <View style={styles.bottom}>
          <View style={styles.plate}>
            <Text style={styles.plateText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
              {formatPlate(record.plate_number)}
            </Text>
          </View>
          <View style={styles.deviceTag}>
            <Ionicons name="videocam-outline" size={12} color={colors.textSecondary} />
            <Text style={styles.deviceText}>{record.device_id}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </View>
      </LinearGradient>
    </Pressable>
  );
}

export function formatPlate(plate: string): string {
  const p = plate.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (p.length >= 10) {
    return `${p.slice(0, 2)} ${p.slice(2, 4)} ${p.slice(4, 6)} ${p.slice(6)}`;
  }
  return p;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 14,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.85,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarLetter: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
  },
  info: {
    flex: 1,
    gap: 6,
  },
  brand: {
    ...typography.h3,
    color: colors.text,
  },
  model: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: '55%',
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.textMuted,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  time: {
    ...typography.caption,
    color: colors.textMuted,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  plate: {
    backgroundColor: '#F7F3E3',
    borderWidth: 2,
    borderColor: '#D9D2B6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flex: 1,
  },
  plateText: {
    color: '#111318',
    fontFamily: fontFamilyMono,
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 1.5,
  },
  deviceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deviceText: {
    ...typography.caption2,
    color: colors.textSecondary,
  },
});