import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { gradients, radius, typography, colors } from '@/theme';

export function BrandMark({ size = 48 }: { size?: number }) {
  const icon = Math.round(size * 0.46);
  return (
    <LinearGradient
      colors={gradients.brand}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.mark, { width: size, height: size, borderRadius: size * 0.32 }]}
    >
      <Ionicons name="car-sport" size={icon} color="#fff" />
    </LinearGradient>
  );
}

export function BrandWordmark({ subtitle }: { subtitle?: string }) {
  return (
    <View style={styles.wordmark}>
      <Text style={styles.title}>
        Auto<Text style={styles.accent}>Pulse</Text>
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4F7CFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  wordmark: {
    alignItems: 'center',
    gap: 2,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  accent: {
    color: colors.primary,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});