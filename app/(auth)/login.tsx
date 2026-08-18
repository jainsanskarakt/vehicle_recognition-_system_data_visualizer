import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { GlowBackground } from '@/components/ui/GlowBackground';
import { TextField } from '@/components/ui/TextField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { BrandMark, BrandWordmark } from '@/components/BrandMark';
import { useAuth } from '@/hooks/useAuth';
import { colors, radius, typography } from '@/theme';

export default function LoginScreen() {
  const { signIn, signInDemo, isMockMode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await signIn(email, password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const demo = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      await signInDemo();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Demo sign in failed.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <Screen>
      <GlowBackground />
      <View style={styles.content}>
        <View style={styles.header}>
          <BrandMark size={56} />
          <BrandWordmark subtitle="Vehicle recognition intelligence" />
        </View>

        <View style={styles.form}>
          <Text style={styles.welcome}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to monitor your fleet activity in real time.</Text>

          <TextField
            label="Email"
            icon="mail-outline"
            placeholder="you@company.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <TextField
            label="Password"
            icon="lock-closed-outline"
            placeholder="••••••••"
            secure
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
          />

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <PrimaryButton title="Sign in" onPress={submit} loading={loading} />

          {isMockMode ? (
            <>
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>
              <Pressable
                onPress={demo}
                disabled={demoLoading}
                style={({ pressed }) => [styles.demoBtn, pressed && styles.demoBtnPressed]}
              >
                <Ionicons name="sparkles" size={16} color={colors.accent} />
                <Text style={styles.demoText}>
                  {demoLoading ? 'Entering demo…' : 'Explore with a demo account'}
                </Text>
              </Pressable>
            </>
          ) : null}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to AutoPulse?</Text>
          <Pressable onPress={() => router.push('/signup')} hitSlop={8}>
            <Text style={styles.footerLink}>Create an account</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    gap: 40,
  },
  header: {
    alignItems: 'center',
    gap: 14,
  },
  form: {
    gap: 16,
  },
  welcome: {
    ...typography.h1,
    fontSize: 26,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
    marginTop: -8,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: 12,
  },
  errorText: {
    ...typography.bodySmall,
    color: colors.danger,
    flex: 1,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(34,211,238,0.35)',
    backgroundColor: colors.accentSoft,
    borderRadius: radius.lg,
    minHeight: 54,
  },
  demoBtnPressed: {
    opacity: 0.85,
  },
  demoText: {
    ...typography.h3,
    color: colors.accent,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  footerText: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
  footerLink: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '700',
  },
});