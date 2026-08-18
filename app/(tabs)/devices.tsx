import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '@/components/ui/Screen';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusPill } from '@/components/ui/StatusPill';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { GlowBackground } from '@/components/ui/GlowBackground';
import { useDevices } from '@/hooks/useDevices';
import { colors, radius, shadows, typography } from '@/theme';
import { relativeLabel } from '@/utils/format';
import type { DeviceInfo } from '@/types';

export default function DevicesScreen() {
  const { devices, loading, error, refresh } = useDevices();

  const online = devices.filter((d) => d.status === 'online').length;

  const renderItem = useCallback(({ item, index }: { item: DeviceInfo; index: number }) => (
    <Animated.View entering={FadeInDown.duration(300)}>
      <GlassCard style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.icon, { backgroundColor: item.status === 'online' ? colors.successSoft : colors.dangerSoft }]}>
            <Ionicons
              name="videocam"
              size={20}
              color={item.status === 'online' ? colors.success : colors.danger}
            />
          </View>
          <View style={styles.info}>
            <Text style={styles.label}>{item.label}</Text>
            <Text style={styles.id}>{item.device_id}</Text>
          </View>
          <StatusPill
            tone={item.status === 'online' ? 'online' : 'offline'}
            label={item.status === 'online' ? 'Online' : 'Offline'}
          />
        </View>
        <View style={styles.footer}>
          <View style={styles.footerItem}>
            <Ionicons name="cloud-done-outline" size={13} color={colors.textMuted} />
            <Text style={styles.footerText}>
              {item.last_synced_at ? `Synced ${relativeLabel(item.last_synced_at)}` : 'Never synced'}
            </Text>
          </View>
          {item.last_heartbeat_at ? (
            <View style={styles.footerItem}>
              <Ionicons name="heart-outline" size={13} color={colors.textMuted} />
              <Text style={styles.footerText}>{relativeLabel(item.last_heartbeat_at)}</Text>
            </View>
          ) : null}
        </View>
      </GlassCard>
    </Animated.View>
  ), []);

  return (
    <Screen scroll={false}>
      <GlowBackground />
      <View style={styles.header}>
        <Text style={styles.title}>Devices</Text>
        <Text style={styles.subtitle}>
          {online} of {devices.length} cameras online
        </Text>
      </View>

      {loading ? (
        <View style={styles.skeletonWrap}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} width="100%" height={120} radius={22} />
          ))}
        </View>
      ) : (
        <FlatList
          data={devices}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={loading}
          onRefresh={refresh}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <EmptyState
              icon="videocam-outline"
              title="No devices registered"
              subtitle="Your embedded cameras will appear here once they start reporting."
            />
          }
          ListFooterComponent={
            error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : null
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 4,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  card: {
    ...shadows.card,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  label: {
    ...typography.h3,
    color: colors.text,
  },
  id: {
    ...typography.caption2,
    color: colors.textMuted,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  footerText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  separator: {
    height: 12,
  },
  skeletonWrap: {
    paddingHorizontal: 16,
    gap: 12,
  },
  errorText: {
    ...typography.bodySmall,
    color: colors.danger,
    textAlign: 'center',
    marginTop: 16,
  },
});