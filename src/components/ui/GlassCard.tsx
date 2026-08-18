import { StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radius, shadows } from '@/theme';
import type { PropsWithChildren } from 'react';

interface GlassCardProps extends ViewProps {
  gradient?: boolean;
  padded?: boolean;
  pressed?: boolean;
}

export function GlassCard({
  gradient = true,
  padded = true,
  pressed,
  style,
  children,
  ...rest
}: PropsWithChildren<GlassCardProps>) {
  return (
    <View style={[shadows.card, style]}>
      {gradient ? (
        <LinearGradient
          colors={gradients.card}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.base, pressed && styles.pressed]}
        >
          <View style={[styles.inner, padded && styles.padded]}>{children}</View>
        </LinearGradient>
      ) : (
        <View style={[styles.base, styles.plain, pressed && styles.pressed]}>
          <View style={[styles.inner, padded && styles.padded]}>{children}</View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: colors.card,
  },
  plain: {
    backgroundColor: colors.surface,
  },
  pressed: {
    backgroundColor: colors.cardPressed,
    borderColor: colors.borderStrong,
  },
  inner: {
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  padded: {
    padding: 16,
  },
});

export function gradientViewStyle(): ViewStyle {
  return { borderRadius: radius.xl };
}