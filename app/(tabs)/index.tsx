import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { Screen } from '@/components/ui/Screen';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { GlowBackground } from '@/components/ui/GlowBackground';
import { VehicleCard } from '@/components/VehicleCard';
import { SearchBar } from '@/components/SearchBar';
import { SortFilterBar } from '@/components/SortFilterBar';
import { StatCard, LiveBadge } from '@/components/StatsHeader';
import { BrandMark } from '@/components/BrandMark';
import { useVehicleRecords } from '@/hooks/useVehicleRecords';
import { useFilterOptions, useDevices } from '@/hooks/useDevices';
import { useAuth } from '@/hooks/useAuth';
import { provider } from '@/services/provider';
import { colors, radius, shadows, typography } from '@/theme';
import type { SortDirection, SortKey, VehicleFilterChip, VehicleRecord } from '@/types';
import { router } from 'expo-router';

function useGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function RecordsScreen() {
  const { user } = useAuth();
  const greeting = useGreeting();
  const { options } = useFilterOptions();
  const { devices } = useDevices();
  const { isMockMode: mock } = useAuth();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('captured_at');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [brand, setBrand] = useState<string | undefined>();
  const [color, setColor] = useState<string | undefined>();
  const [city, setCity] = useState<string | undefined>();
  const [deviceId, setDeviceId] = useState<string | undefined>();
  const [simulatePulse, setSimulatePulse] = useState(false);
  const [lastIngestAt, setLastIngestAt] = useState<number | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const query = useMemo(
    () => ({
      search: debouncedSearch,
      sortBy,
      sortDir,
      brand,
      color,
      city,
      deviceId,
    }),
    [debouncedSearch, sortBy, sortDir, brand, color, city, deviceId],
  );

  const { records, total, loading, refreshing, error, offline, refresh } = useVehicleRecords(query);

  const activeChips = useMemo<VehicleFilterChip[]>(() => {
    const chips: VehicleFilterChip[] = [];
    if (brand) chips.push({ key: 'brand', label: brand, value: brand });
    if (color) chips.push({ key: 'color', label: color, value: color });
    if (city) chips.push({ key: 'city', label: city, value: city });
    if (deviceId) {
      const label = options.devices.find((d) => d.device_id === deviceId)?.label ?? deviceId;
      chips.push({ key: 'device', label, value: deviceId });
    }
    return chips;
  }, [brand, color, city, deviceId, options.devices]);

  const clearAll = useCallback(() => {
    setBrand(undefined);
    setColor(undefined);
    setCity(undefined);
    setDeviceId(undefined);
  }, []);

  const clearChip = useCallback((chip: VehicleFilterChip) => {
    if (chip.key === 'brand') setBrand(undefined);
    if (chip.key === 'color') setColor(undefined);
    if (chip.key === 'city') setCity(undefined);
    if (chip.key === 'device') setDeviceId(undefined);
  }, []);

  const simulateIngest = useCallback(async () => {
    setSimulatePulse(true);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLastIngestAt(Date.now());
    await provider.simulateIngest();
    setTimeout(() => setSimulatePulse(false), 600);
  }, []);

  const todayCount = useMemo(
    () => records.filter((r) => format(new Date(r.captured_at), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')).length,
    [records],
  );
  const onlineDevices = useMemo(() => devices.filter((d) => d.status === 'online').length, [devices]);
  const activeFilterCount = activeChips.length;

  const renderItem = useCallback(
    ({ item, index }: { item: VehicleRecord; index: number }) => (
      <Animated.View entering={FadeInDown.duration(320)}>
        <VehicleCard record={item} index={index} onPress={(r) => router.push(`/record/${r.id}`)} />
      </Animated.View>
    ),
    [],
  );

  const listHeader = (
    <View style={styles.listHeader}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.headerName}>{user?.profile.org_name ?? 'Fleet Control'}</Text>
          </View>
          <View style={styles.headerRight}>
            <LiveBadge active={!offline} />
            <View style={styles.avatar}>
              <BrandMark size={34} />
            </View>
          </View>
        </View>
      </View>

      {offline ? (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={14} color={colors.warning} />
          <Text style={styles.offlineText}>Offline — showing cached data</Text>
        </View>
      ) : null}

      <View style={styles.statsRow}>
        <StatCard icon="car-outline" label="Vehicles" value={String(total)} />
        <StatCard icon="calendar-outline" label="Today" value={String(todayCount)} accent={colors.accent} soft={colors.accentSoft} />
        <StatCard icon="videocam-outline" label="Cameras" value={String(onlineDevices)} accent={colors.success} soft={colors.successSoft} />
      </View>

      <View style={styles.controls}>
        <SearchBar value={search} onChangeText={setSearch} />
        <SortFilterBar
          sortBy={sortBy}
          sortDir={sortDir}
          onSortChange={setSortBy}
          onSortDirToggle={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
          brand={brand}
          color={color}
          city={city}
          deviceId={deviceId}
          onBrand={(v) => setBrand(v ?? undefined)}
          onColor={(v) => setColor(v ?? undefined)}
          onCity={(v) => setCity(v ?? undefined)}
          onDevice={(v) => setDeviceId(v ?? undefined)}
          options={options}
          resultCount={total}
          activeChips={activeChips}
          onClearChip={clearChip}
          onClearAll={clearAll}
        />
      </View>
    </View>
  );

  return (
    <Screen scroll={false}>
      <GlowBackground />
      {loading && records.length === 0 ? (
        <View style={styles.skeletonWrap}>
          {listHeader}
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={{ gap: 12 }}>
              <CardSkeleton />
            </View>
          ))}
        </View>
      ) : error && records.length === 0 ? (
        <View style={styles.errorWrap}>
          {listHeader}
          <ErrorState message={error} onRetry={refresh} />
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={
            <EmptyState
              icon={search || activeFilterCount > 0 ? 'search-outline' : 'car-outline'}
              title={search || activeFilterCount > 0 ? 'No matches found' : 'No vehicles captured yet'}
              subtitle={
                search || activeFilterCount > 0
                  ? 'Try adjusting your search or clearing the active filters.'
                  : 'Captured vehicles will appear here the moment they are recognized.'
              }
              actionLabel={search || activeFilterCount > 0 ? 'Clear filters' : undefined}
              onAction={() => {
                setSearch('');
                clearAll();
              }}
            />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={refresh}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}

      {mock && !offline ? (
        <Pressable
          onPress={simulateIngest}
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed, simulatePulse && styles.fabPulse]}
        >
          <Ionicons name="sparkles" size={18} color="#fff" />
          <Text style={styles.fabText}>{simulatePulse ? 'Captured' : 'Simulate capture'}</Text>
        </Pressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  listHeader: {
    gap: 16,
  },
  header: {
    paddingTop: 4,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    gap: 2,
  },
  greeting: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
  headerName: {
    ...typography.h1,
    color: colors.text,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  offlineText: {
    ...typography.caption,
    color: colors.warning,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  controls: {
    gap: 12,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  separator: {
    height: 12,
  },
  skeletonWrap: {
    flex: 1,
    paddingTop: 8,
    paddingHorizontal: 16,
    gap: 12,
  },
  errorWrap: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: radius.full,
    ...shadows.float,
  },
  fabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
  fabPulse: {
    backgroundColor: colors.success,
  },
  fabText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});