import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Pill } from '@/components/ui/Pill';
import { FilterSheet } from '@/components/FilterSheet';
import { colors, typography } from '@/theme';
import type { DeviceInfo, FilterOptions, SortDirection, SortKey, VehicleFilterChip } from '@/types';

interface SortFilterBarProps {
  sortBy: SortKey;
  sortDir: SortDirection;
  onSortChange: (key: SortKey) => void;
  onSortDirToggle: () => void;
  brand?: string;
  color?: string;
  city?: string;
  deviceId?: string;
  onBrand: (v: string | null) => void;
  onColor: (v: string | null) => void;
  onCity: (v: string | null) => void;
  onDevice: (v: string | null) => void;
  options: FilterOptions;
  resultCount: number;
  activeChips: VehicleFilterChip[];
  onClearChip: (chip: VehicleFilterChip) => void;
  onClearAll: () => void;
}

type SheetKind = 'sort' | 'brand' | 'color' | 'city' | 'device' | null;

const SORT_LABELS: Record<SortKey, string> = {
  captured_at: 'Most recent',
  brand: 'Brand',
  color: 'Color',
  city: 'City',
  plate: 'Plate number',
};

const SORT_ICONS: Record<SortKey, keyof typeof Ionicons.glyphMap> = {
  captured_at: 'time-outline',
  brand: 'pricetag-outline',
  color: 'color-palette-outline',
  city: 'location-outline',
  plate: 'barcode-outline',
};

export function SortFilterBar({
  sortBy,
  sortDir,
  onSortChange,
  onSortDirToggle,
  brand,
  color,
  city,
  deviceId,
  onBrand,
  onColor,
  onCity,
  onDevice,
  options,
  resultCount,
  activeChips,
  onClearChip,
  onClearAll,
}: SortFilterBarProps) {
  const [sheet, setSheet] = useState<SheetKind>(null);

  const deviceMap = new Map(options.devices.map((d) => [d.device_id, d] as const));

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        keyboardShouldPersistTaps="handled"
      >
        <Pill
          label={`${SORT_LABELS[sortBy]} · ${sortDir === 'asc' ? 'A–Z' : 'Z–A'}`}
          icon={SORT_ICONS[sortBy]}
          onPress={() => setSheet('sort')}
        />
        <Pill
          label={brand ?? 'Brand'}
          icon="pricetag-outline"
          selected={Boolean(brand)}
          onPress={() => setSheet('brand')}
        />
        <Pill
          label={color ?? 'Color'}
          icon="color-palette-outline"
          selected={Boolean(color)}
          onPress={() => setSheet('color')}
        />
        <Pill
          label={city ?? 'City'}
          icon="location-outline"
          selected={Boolean(city)}
          onPress={() => setSheet('city')}
        />
        <Pill
          label={deviceMap.get(deviceId ?? '')?.label ?? 'Device'}
          icon="videocam-outline"
          selected={Boolean(deviceId)}
          onPress={() => setSheet('device')}
        />
      </ScrollView>

      <View style={styles.resultRow}>
        <Text style={styles.resultText}>
          <Text style={styles.resultCount}>{resultCount}</Text> {resultCount === 1 ? 'vehicle' : 'vehicles'}
        </Text>
        {activeChips.length > 0 ? (
          <Pressable onPress={onClearAll} hitSlop={8}>
            <Text style={styles.clearAll}>Clear all</Text>
          </Pressable>
        ) : null}
      </View>

      {activeChips.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {activeChips.map((chip) => (
            <Pill
              key={`${chip.key}-${chip.value}`}
              label={chip.label}
              selected
              activeColor={colors.accent}
              onPress={() => onClearChip(chip)}
            />
          ))}
        </ScrollView>
      ) : null}

      <FilterSheet
        visible={sheet === 'sort'}
        title="Sort by"
        icon="swap-vertical-outline"
        options={(Object.keys(SORT_LABELS) as SortKey[]).map((key) => ({
          label: SORT_LABELS[key],
          value: key,
        }))}
        selected={sortBy}
        allowClear={false}
        onSelect={(v) => {
          if (v) onSortChange(v as SortKey);
        }}
        onClose={() => setSheet(null)}
        footer={
          <View style={styles.dirRow}>
            <Text style={styles.dirLabel}>Direction</Text>
            <View style={styles.dirGroup}>
              {(['asc', 'desc'] as SortDirection[]).map((dir) => (
                <Pressable
                  key={dir}
                  onPress={() => {
                    if (dir !== sortDir) onSortDirToggle();
                  }}
                  style={[styles.dirBtn, sortDir === dir && styles.dirBtnActive]}
                >
                  <Ionicons
                    name={dir === 'asc' ? 'arrow-up-outline' : 'arrow-down-outline'}
                    size={14}
                    color={sortDir === dir ? '#fff' : colors.textSecondary}
                  />
                  <Text style={[styles.dirBtnText, sortDir === dir && styles.dirBtnTextActive]}>
                    {dir === 'asc' ? 'Ascending' : 'Descending'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
      />

      <FilterSheet
        visible={sheet === 'brand'}
        title="Brand"
        icon="pricetag-outline"
        options={options.brands.map((b) => ({ label: b, value: b }))}
        selected={brand ?? null}
        onSelect={onBrand}
        onClose={() => setSheet(null)}
      />
      <FilterSheet
        visible={sheet === 'color'}
        title="Color"
        icon="color-palette-outline"
        options={options.colors.map((c) => ({ label: c, value: c }))}
        selected={color ?? null}
        onSelect={onColor}
        onClose={() => setSheet(null)}
      />
      <FilterSheet
        visible={sheet === 'city'}
        title="City"
        icon="location-outline"
        options={options.cities.map((c) => ({ label: c, value: c }))}
        selected={city ?? null}
        onSelect={onCity}
        onClose={() => setSheet(null)}
      />
      <FilterSheet
        visible={sheet === 'device'}
        title="Device"
        icon="videocam-outline"
        options={options.devices.map((d) => ({ label: d.label, value: d.device_id, meta: d.device_id }))}
        selected={deviceId ?? null}
        onSelect={onDevice}
        onClose={() => setSheet(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  row: {
    gap: 8,
    paddingRight: 8,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  resultText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  resultCount: {
    color: colors.text,
    fontWeight: '800',
  },
  clearAll: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '700',
  },
  chipsRow: {
    gap: 8,
    paddingRight: 8,
  },
  dirRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  dirLabel: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '700',
  },
  dirGroup: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  dirBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  dirBtnActive: {
    backgroundColor: colors.primary,
  },
  dirBtnText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  dirBtnTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
});