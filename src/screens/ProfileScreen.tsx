import { Alert, StyleSheet, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { AppText, Avatar, Button, Chip, Icon, Money, Skeleton, Surface } from '@/components/atoms';
import { ListItem, SectionHeader, TokenCode } from '@/components/molecules';
import { ErrorState, ProfileSwitcherSheet, Screen } from '@/components/organisms';
import { PROFILE_KIND_LABEL, formatDateTime, maskAccountNumber } from '@/domain';
import { useProfileSwitcher } from '@/hooks/useProfileSwitcher';
import { useAccounts, usePreferencesStore, useProfile, useSessionStore, type ThemeMode } from '@/state';
import { radius, useTheme } from '@/theme';

export function ProfileScreen() {
  const t = useTheme();
  const profile = useProfile();
  const accounts = useAccounts();
  const { themeMode, setThemeMode, hideBalances, toggleBalances } = usePreferencesStore();
  const token = useSessionStore((s) => s.token);
  const startedAt = useSessionStore((s) => s.startedAt);
  const signOut = useSessionStore((s) => s.signOut);
  const resetDevice = useSessionStore((s) => s.resetDevice);
  const switcher = useProfileSwitcher();

  if (profile.isError && !profile.data) {
    return (
      <Screen hero>
        <ErrorState error={profile.error} onRetry={() => void profile.refetch()} />
        <Button label="Cambiar de perfil" variant="ghost" size="md" icon="swap" onPress={switcher.open} />
        <ProfileSwitcherSheet {...switcher.sheetProps} />
      </Screen>
    );
  }

  const confirmSignOut = () =>
    Alert.alert('¿Cerrar sesión?', 'Tu FinToken se queda en este teléfono para que vuelvas a entrar rápido.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: () => { signOut(); router.replace('/welcome'); } },
    ]);

  const confirmReset = () =>
    Alert.alert('¿Quitar FinToken de este teléfono?', 'Tendrás que activarlo de nuevo (código SMS, PIN y Face ID).', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Quitar', style: 'destructive', onPress: () => { resetDevice(); router.replace('/welcome'); } },
    ]);

  const p = profile.data;

  return (
    <Screen hero testID="profile-screen">
      <AppText variant="h1" accessibilityRole="header" style={styles.title}>
        Mi perfil
      </AppText>

      <Surface style={styles.identity}>
        {p ? (
          <>
            <View style={styles.idRow}>
              <Avatar uri={p.avatar || undefined} name={p.name} size={64} />
              <View style={{ flex: 1 }}>
                {p.kind ? (
                  <AppText variant="caption" tone="primary" testID="profile-kind">
                    Perfil activo · {PROFILE_KIND_LABEL[p.kind]}
                  </AppText>
                ) : null}
                <AppText variant="h2" numberOfLines={1} testID="profile-name">
                  {p.name}
                </AppText>
                <AppText variant="caption" tone="muted" numberOfLines={1} testID="profile-email">
                  {p.email}
                </AppText>
                {p.handle ? (
                  <AppText variant="label" tone="primary">
                    {p.handle}
                  </AppText>
                ) : null}
              </View>
            </View>
            <Button label="Cambiar de perfil" variant="secondary" size="md" icon="swap" onPress={switcher.open} testID="switch-profile" />
            <View style={[styles.qr, { backgroundColor: t.surfaceAlt }]}>
              <Icon name="qr" size={40} color={t.text} strokeWidth={1.6} />
              <View style={{ flex: 1 }}>
                <AppText variant="bodyStrong">Cobra con tu {p.handle ?? 'QR'}</AppText>
                <AppText variant="caption" tone="muted">
                  Muestra este código y te transfieren al instante.
                </AppText>
              </View>
            </View>
          </>
        ) : (
          <View style={{ gap: 10 }} accessibilityLabel="Cargando perfil">
            <Skeleton width={64} height={64} radius={32} />
            <Skeleton width="60%" />
            <Skeleton width="40%" />
          </View>
        )}
      </Surface>

      <View style={styles.block}>
        <SectionHeader title="Cuentas asociadas" />
        <Surface style={styles.list}>
          {accounts.isLoading ? (
            <Skeleton height={56} />
          ) : (
            accounts.data?.map((a) => (
              <ListItem
                key={a.id}
                icon={a.type === 'corriente' ? 'card' : 'bank'}
                title={a.alias ?? `Cuenta de ${a.type}`}
                subtitle={`${a.type === 'ahorros' ? 'Ahorros' : 'Corriente'} ${a.currency} ${maskAccountNumber(a.number)}`}
                onPress={() => router.push({ pathname: '/accounts/[id]', params: { id: a.id } })}
                right={<Money variant="label" amount={a.balance} currency={a.currency} hideable />}
              />
            ))
          )}
        </Surface>
      </View>

      <View style={styles.block}>
        <SectionHeader title="Preferencias" />
        <Surface style={[styles.list, { gap: 10, paddingVertical: 14 }]}>
          <AppText variant="label" tone="muted">
            Apariencia
          </AppText>
          <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Apariencia">
            {(
              [
                ['system', 'Automático'],
                ['light', 'Claro'],
                ['dark', 'Oscuro'],
              ] as [ThemeMode, string][]
            ).map(([mode, label]) => (
              <Chip key={mode} label={label} selected={themeMode === mode} onPress={() => setThemeMode(mode)} />
            ))}
          </View>
          <ListItem
            icon={hideBalances ? 'eyeOff' : 'eye'}
            title="Ocultar saldos"
            subtitle="Útil cuando abres la app en público"
            right={<Switch value={hideBalances} onValueChange={toggleBalances} accessibilityLabel="Ocultar saldos" trackColor={{ true: t.primary, false: t.border }} />}
          />
        </Surface>
      </View>

      <View style={styles.block}>
        <SectionHeader title="Seguridad" />
        <Surface style={styles.list}>
          {token ? (
            <View style={styles.token}>
              <View style={styles.tokenHead}>
                <Icon name="shield" size={20} color={t.success} />
                <AppText variant="bodyStrong" style={{ flex: 1 }}>
                  FinToken activo aquí
                </AppText>
                <AppText variant="caption" tone="subtle">
                  {token.biometrics ? 'con Face ID' : 'con PIN'}
                </AppText>
              </View>
              <TokenCode seed={token.seed} />
            </View>
          ) : null}
          <ListItem icon="phone" title="Sesión activa" subtitle={startedAt ? `Este teléfono · desde ${formatDateTime(startedAt)}` : 'Este teléfono'} />
          <ListItem icon="key" title="Quitar FinToken de este teléfono" onPress={confirmReset} />
          <ListItem icon="logout" title="Cerrar sesión" onPress={confirmSignOut} danger />
        </Surface>
      </View>
      <ProfileSwitcherSheet {...switcher.sheetProps} />
      <AppText variant="caption" tone="subtle" align="center" style={styles.version}>
        FinBank 1.0.0 · demo técnica
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { paddingTop: 12, paddingBottom: 12 },
  identity: { padding: 16, gap: 14 },
  idRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  qr: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radius.md },
  block: { marginTop: 24 },
  list: { paddingHorizontal: 12, paddingVertical: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  token: { paddingVertical: 12, paddingHorizontal: 4, gap: 10 },
  tokenHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  version: { marginTop: 24 },
});
