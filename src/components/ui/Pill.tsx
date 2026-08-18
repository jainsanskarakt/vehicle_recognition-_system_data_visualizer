import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, typography } from '@/theme';

interface PillProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  selected?: boolean;
  onPress?: () => void;
  activeColor?: string;
  style?: ViewStyle;
}

export function Pill({ label, icon, selected, onPress, activeColor = colors.primary, style }: PillProps) {
  return (
    <Pressable onPress={onPress} style={[styles.base, selected && { backgroundColor: `${activeColor}26`, borderColor: activeColor }, style]}>
      {icon ? (
        <Ionicons name={icon} size={14} color={selected ? activeColor : colors.textSecondary} />
      ) : null}
      <Text style={[styles.label, { color: selected ? activeColor : colors.textSecondary }]} numberOfLines={1}>
        {label}
      </Text>
      {selected ? (
        <Ionicons name="close-circle" size={14} color={activeColor} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
});

export { View as PillRow };