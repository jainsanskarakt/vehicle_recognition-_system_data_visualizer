import { StyleSheet, Pressable, Text, View, type ActivityIndicatorProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, gradients, radius, shadows } from '@/theme';
import { ActivityIndicator } from 'react-native';

interface PrimaryButtonProps {
  title: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: React.ComponentProps<typeof View>['style'];
}

export function PrimaryButton({ title, onPress, loading, disabled, icon, style }: PrimaryButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <View style={[shadows.float, style]}>
      <Pressable
        onPress={() => {
          if (isDisabled) return;
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onPress?.();
        }}
        disabled={isDisabled}
        style={({ pressed }) => [styles.pressable, pressed && !isDisabled && styles.pressed]}
      >
        <LinearGradient
          colors={isDisabled ? ['#2A3144', '#2A3144'] : gradients.brand}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              {icon}
              <Text style={styles.label}>{title}</Text>
            </>
          )}
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  gradient: {
    minHeight: 54,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
  },
  label: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});