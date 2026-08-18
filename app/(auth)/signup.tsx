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

export default function SignupScreen() {
  const { signUp } = useAuth();
  const [orgName, setOrgName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (!orgName.trim()) {
      setError('Please enter your organization name.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await signUp(email, password, orgName);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign up failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <GlowBackground />
      <View style={styles.content}>
        <View style={styles.header}>
          <BrandMark size={52} />
          <BrandWordmark />
        </View>

        <View style={styles.form}>
          <View style={styles.titleRow}>
            <Pressable onPress={() => router.back()} hitSlop={10}>
              <Ionicons name="arrow-back" size={22} color={colors.textSecondary} />
            </Pressable>
            <View style={styles.titleWrap}>
              <Text style={styles.welcome}>Create your workspace</Text>
              <Text style={styles.subtitle}>Your data stays scoped to your organization.</Text>
            </View>
          </View>

          <TextField
            label="Organization"
            icon="business-outline"
            placeholder="Acme Logistics"
            value={orgName}
            onChangeText={setOrgName}
            autoCapitalize="words"
          />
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
            placeholder="At least 6 characters"
            secure
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
          />
          <TextField
            label="Confirm password"
            icon="shield-checkmark-outline"
            placeholder="Repeat password"
            secure
            value={confirm}
            onChangeText={setConfirm}
            autoCapitalize="none"
          />

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <PrimaryButton title="Create account" onPress={submit} loading={loading} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Pressable onPress={() => router.replace('/login')} hitSlop={8}>
            <Text style={styles.footerLink}>Sign in</Text>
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
    paddingVertical: 24,
    justifyContent: 'center',
    gap: 28,
  },
  header: {
    alignItems: 'center',
    gap: 12,
  },
  form: {
    gap: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titleWrap: {
    flex: 1,
    gap: 4,
  },
  welcome: {
    ...typography.h1,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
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