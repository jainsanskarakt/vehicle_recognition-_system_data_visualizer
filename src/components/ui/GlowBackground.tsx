import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '@/theme';

export function GlowBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient colors={[colors.bg, colors.bgElevated]} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={gradients.glow}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.glowTop}
      />
      <LinearGradient
        colors={['rgba(139,92,246,0.18)', 'transparent']}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.glowBottom}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  glowTop: {
    position: 'absolute',
    top: -140,
    left: -80,
    width: 360,
    height: 360,
    borderRadius: 180,
    opacity: 0.7,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -180,
    right: -120,
    width: 420,
    height: 420,
    borderRadius: 210,
    opacity: 0.5,
  },
});