import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { GlassCard } from '@/components/ui/GlassCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { GlowBackground } from '@/components/ui/GlowBackground';
import { StatusPill } from '@/components/ui/StatusPill';
import { brandGradient, colorSwatch } from '@/constants/brands';
import { provider } from '@/services/provider';
import { colors, fontFamilyMono, radius, typography } from '@/theme';
import { formatDateTime } from '@/utils/format';
import { formatPlate } from '@/components/VehicleCard';
import type { VehicleRecord } from '@/types';

export default function RecordDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<VehicleRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await provider.getRecord(id);
      setRecord(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load record');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const gradient = record ? brandGradient(record.brand, 0) : null;

  return (
    <Screen scroll={false}>
      <GlowBackground />
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topBarTitle}>Vehicle record</Text>
        <View style={styles.topBarSpacer} />
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <Skeleton width="100%" height={160} radius={24} />
          <Skeleton width="100%" height={200} radius={24} />
        </View>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : record && gradient ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <LinearGradient
            colors={['rgba(91,140,255,0.14)', 'rgba(139,92,246,0.10)', 'rgba(255,255,255,0.03)']}
            style={styles.hero}
          >
            <View style={styles.heroBrand}>
              <LinearGradient
                colors={[gradient.from, gradient.to]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroAvatar}
              >
                <Text style={styles.heroAvatarLetter}>{record.brand.charAt(0)}</Text>
              </LinearGradient>
              <View style={styles.heroTitleWrap}>
                <Text style={styles.heroBrandName}>{record.brand}</Text>
                <Text style={styles.heroModel}>{record.model ?? '—'}</Text>
              </View>
            </View>

            <View style={styles.plateWrap}>
              <LinearGradient
                colors={['#FDF9E8', '#F3EDCF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={styles.plate}
              >
                <View style={styles.plateTop}>
                  <Text style={styles.plateTag}>IND</Text>
                  <Text style={styles.plateStar}>✳</Text>
                </View>
                <Text style={styles.plateNumber} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                  {formatPlate(record.plate_number)}
                </Text>
              </LinearGradient>
            </View>

            <View style={styles.heroMetaRow}>
              <StatusPill tone="live" label={`Captured ${relativeLabelShort(record.captured_at)}`} />
              <StatusPill tone={record.city ? 'online' : 'neutral'} label={record.city ?? 'City unknown'} />
            </View>
          </LinearGradient>

          <GlassCard padded={false} style={styles.detailsCard}>
            <DetailRow
              icon="pricetag-outline"
              label="Brand"
              value={record.brand}
            />
            <DetailRow icon="options-outline" label="Model" value={record.model ?? '—'} />
            <DetailRow icon="barcode-outline" label="Plate number" value={record.plate_number} mono />
            <DetailRow icon="map-outline" label="Region" value={record.plate_prefix ?? '—'} mono />
            <DetailRow
              icon="color-palette-outline"
              label="Color"
              value={record.color}
              swatch={colorSwatch(record.color) as string}
            />
            <DetailRow icon="location-outline" label="City" value={record.city ?? 'Unknown'} />
            <DetailRow icon="videocam-outline" label="Device" value={record.device_id} />
          </GlassCard>

          <GlassCard padded={false} style={styles.timelineCard}>
            <View style={styles.timelineHeader}>
              <Ionicons name="time-outline" size={16} color={colors.primary} />
              <Text style={styles.timelineTitle}>Timeline</Text>
            </View>
            <TimelineRow icon="videocam-outline" label="Captured by camera" value={formatDateTime(record.captured_at)} first />
            <TimelineRow icon="cloud-done-outline" label="Synced to backend" value={formatDateTime(record.synced_at)} last />
          </GlassCard>

          <View style={styles.recordIdRow}>
            <Text style={styles.recordId}>ID {record.id}</Text>
          </View>
        </ScrollView>
      ) : null}
    </Screen>
  );
}

function relativeLabelShort(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function DetailRow({
  icon,
  label,
  value,
  mono,
  swatch,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  mono?: boolean;
  swatch?: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      <Text style={styles.detailLabel}>{label}</Text>
      <View style={styles.detailValueWrap}>
        {swatch ? <View style={[styles.swatch, { backgroundColor: swatch }]} /> : null}
        <Text style={[styles.detailValue, mono && styles.detailValueMono]} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function TimelineRow({
  icon,
  label,
  value,
  first,
  last,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  first?: boolean;
  last?: boolean;
}) {
  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineTrack}>
        <View style={[styles.timelineDot, first && styles.timelineDotActive]} />
        {!last ? <View style={styles.timelineLine} /> : null}
      </View>
      <View style={styles.timelineContent}>
        <View style={styles.timelineIcon}>
          <Ionicons name={icon} size={14} color={first ? colors.primary : colors.accent} />
        </View>
        <View>
          <Text style={styles.timelineLabel}>{label}</Text>
          <Text style={styles.timelineValue}>{value}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    ...typography.h3,
    color: colors.text,
  },
  topBarSpacer: {
    width: 40,
  },
  loadingWrap: {
    paddingHorizontal: 16,
    gap: 16,
    paddingTop: 8,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 16,
  },
  hero: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    gap: 20,
    overflow: 'hidden',
  },
  heroBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroAvatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroAvatarLetter: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '800',
  },
  heroTitleWrap: {
    gap: 2,
  },
  heroBrandName: {
    ...typography.h1,
    color: colors.text,
  },
  heroModel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  plateWrap: {
    alignItems: 'center',
  },
  plate: {
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    minWidth: 220,
    borderWidth: 2,
    borderColor: '#E3DCC0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  plateTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  plateTag: {
    color: '#23242A',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },
  plateStar: {
    color: '#3A7D44',
    fontSize: 12,
  },
  plateNumber: {
    color: '#111318',
    fontFamily: fontFamilyMono,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 2.5,
    textAlign: 'center',
  },
  heroMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  detailsCard: {
    overflow: 'hidden',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailLabel: {
    ...typography.bodySmall,
    color: colors.textMuted,
    flex: 1,
  },
  detailValueWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: '60%',
  },
  detailValue: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  detailValueMono: {
    fontFamily: fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 1,
  },
  swatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  timelineCard: {
    overflow: 'hidden',
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  timelineTitle: {
    ...typography.h3,
    color: colors.text,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
  },
  timelineTrack: {
    alignItems: 'center',
    width: 12,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.borderStrong,
    marginTop: 18,
  },
  timelineDotActive: {
    backgroundColor: colors.primary,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border,
    marginTop: 2,
  },
  timelineContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 20,
    flex: 1,
  },
  timelineIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineLabel: {
    ...typography.caption2,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  timelineValue: {
    ...typography.bodySmall,
    color: colors.text,
  },
  recordIdRow: {
    alignItems: 'center',
  },
  recordId: {
    ...typography.caption2,
    color: colors.textMuted,
  },
});