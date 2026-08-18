import { useEffect } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { colors, radius, shadows, typography } from '@/theme';

interface SheetOption {
  label: string;
  value: string;
  meta?: string;
}

interface FilterSheetProps {
  visible: boolean;
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  options: SheetOption[];
  selected: string | null;
  onSelect: (value: string | null) => void;
  onClose: () => void;
  allowClear?: boolean;
  footer?: React.ReactNode;
}

export function FilterSheet({
  visible,
  title,
  icon = 'options-outline',
  options,
  selected,
  onSelect,
  onClose,
  allowClear = true,
  footer,
}: FilterSheetProps) {
  useEffect(() => {
    if (!visible) return;
  }, [visible]);

  const select = (value: string) => {
    onSelect(value === selected ? null : value);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose}>
          <BlurView intensity={14} tint="dark" style={StyleSheet.absoluteFill} />
        </Pressable>
        <Animated.View entering={SlideInDown.springify().damping(20)} exiting={SlideOutDown.duration(160)} style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Ionicons name={icon} size={18} color={colors.primary} />
            </View>
            <Text style={styles.title}>{title}</Text>
            {selected ? (
              <Pressable onPress={() => { onSelect(null); onClose(); }} style={styles.clearBtn} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                <Text style={styles.clearText}>Clear</Text>
              </Pressable>
            ) : null}
          </View>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
          <ScrollView showsVerticalScrollIndicator={false} style={styles.list} bounces={false}>
            {allowClear ? (
              <OptionRow label="All" selected={!selected} onPress={() => { onSelect(null); onClose(); }} />
            ) : null}
            {options.map((option) => (
              <OptionRow
                key={option.value}
                label={option.label}
                meta={option.meta}
                selected={selected === option.value}
                onPress={() => select(option.value)}
              />
            ))}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

function OptionRow({ label, meta, selected, onPress }: { label: string; meta?: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.row, selected && styles.rowSelected]}>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, selected && styles.rowLabelSelected]} numberOfLines={1}>
          {label}
        </Text>
        {meta ? <Text style={styles.rowMeta} numberOfLines={1}>{meta}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.bgElevated,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    maxHeight: '70%',
    paddingBottom: 28,
    ...shadows.float,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    marginTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.h2,
    color: colors.text,
    flex: 1,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  clearText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  list: {
    paddingHorizontal: 12,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: radius.md,
  },
  rowSelected: {
    backgroundColor: colors.primarySoft,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    ...typography.body,
    color: colors.text,
  },
  rowLabelSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  rowMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
});