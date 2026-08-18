import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlowBackground } from '@/components/ui/GlowBackground';
import { BrandMark } from '@/components/BrandMark';
import { useAuth } from '@/hooks/useAuth';
import { provider } from '@/services/provider';
import { SEED_USER } from '@/data/seed';
import { colors, radius, typography } from '@/theme';

export default function SettingsScreen() {
  const { user, signOut, isMockMode } = useAuth();
  const [simulation, setSimulation] = useState(true);

  const onToggleSimulation = async (value: boolean) => {
    setSimulation(value);
    await provider.setSimulationEnabled(value);
  };

  const onSignOut = async () => {
    await signOut();
    router.replace('/login');
  };

  return (
    <Screen scroll>
      <GlowBackground />
      <Text style={styles.title}>Settings</Text>

      <GlassCard>
        <View style={styles.profileRow}>
          <View style={styles.avatar}>
            <BrandMark size={48} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.email ?? '—'}</Text>
            <Text style={styles.profileOrg}>{user?.profile.org_name ?? '—'}</Text>
            <Text style={styles.profileRole}>
              {user?.profile.role === 'admin' ? 'Administrator' : 'Viewer'} · {isMockMode ? 'Demo mode' : 'Connected'}
            </Text>
          </View>
        </View>
      </GlassCard>

      <Text style={styles.section}>Preferences</Text>
      <GlassCard padded={false} style={styles.card}>
        {isMockMode ? (
          <SettingRow
            icon="pulse-outline"
            iconColor={colors.accent}
            title="Simulate live captures"
            subtitle="Periodically add mock vehicles to demo realtime sync."
            control={
              <Switch
                value={simulation}
                onValueChange={onToggleSimulation}
                trackColor={{ false: colors.surface2, true: `${colors.primary}99` }}
                thumbColor={simulation ? colors.primary : colors.textMuted}
              />
            }
          />
        ) : null}

        <SettingRow
          icon="cloud-offline-outline"
          iconColor={colors.warning}
          title="Offline cache"
          subtitle="Records are cached locally for offline viewing."
          control={<Checkmark />}
        />

        <SettingRow
          icon="shield-checkmark-outline"
          iconColor={colors.success}
          title="Row-level security"
          subtitle="Data is scoped to your organization."
          control={<Checkmark />}
        />
      </GlassCard>

      <Text style={styles.section}>Data</Text>
      <GlassCard padded={false} style={styles.card}>
        {isMockMode ? (
          <>
            <SettingRow
              icon="information-circle-outline"
              iconColor={colors.primary}
              title="Demo credentials"
              subtitle={`Email: ${SEED_USER.email} · Password: ${SEED_USER.password}`}
            />
            <SettingRow
              icon="trash-outline"
              iconColor={colors.danger}
              title="Reset demo data"
              subtitle="Reseed the local mock database."
              onPress={async () => {
                await provider.clearLocalData();
                await signOut();
                router.replace('/login');
              }}
            />
          </>
        ) : null}
      </GlassCard>

      <Text style={styles.section}>Account</Text>
      <GlassCard padded={false} style={styles.card}>
        <SettingRow
          icon="log-out-outline"
          iconColor={colors.danger}
          title="Sign out"
          subtitle="Return to the login screen."
          onPress={onSignOut}
        />
      </GlassCard>

      <View style={styles.version}>
        <Text style={styles.versionText}>AutoPulse v1.0.0</Text>
      </View>
    </Screen>
  );
}

function Checkmark() {
  return (
    <View style={styles.check}>
      <Ionicons name="checkmark" size={16} color={colors.success} />
    </View>
  );
}

function SettingRow({
  icon,
  iconColor,
  title,
  subtitle,
  control,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  title: string;
  subtitle?: string;
  control?: React.ReactNode;
  onPress?: () => void;
}) {
  const body = (
    <View style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: `${iconColor}1A` }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      {control ? <View>{control}</View> : <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />}
    </View>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{body}</Pressable>;
  }
  return body;
}

const styles = StyleSheet.create({
  title: {
    ...typography.h1,
    color: colors.text,
    marginBottom: 16,
    marginTop: 8,
  },
  section: {
    ...typography.caption2,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 24,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    ...typography.h3,
    color: colors.text,
  },
  profileOrg: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  profileRole: {
    ...typography.caption2,
    color: colors.textMuted,
  },
  card: {
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 60,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  rowSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  version: {
    alignItems: 'center',
    marginTop: 24,
  },
  versionText: {
    ...typography.caption2,
    color: colors.textMuted,
  },
});