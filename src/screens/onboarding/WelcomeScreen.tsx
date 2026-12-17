import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppText, Button, Illustration, Logo } from '@/components/atoms';
import { Screen } from '@/components/organisms';
import { confirmWithBiometrics } from '@/hooks/useBiometricConfirm';
import { useResponsive } from '@/hooks/useResponsive';
import { useSessionStore } from '@/state';

/** First screen. New device → activate FinToken. Device with token → quick sign-in. */
export function WelcomeScreen() {
  const { compact } = useResponsive();
  const token = useSessionStore((s) => s.token);
  const signIn = useSessionStore((s) => s.signIn);

  const enter = async () => {
    if (token?.biometrics) {
      const ok = await confirmWithBiometrics('Entra a FinBank');
      if (ok) {
        signIn();
        router.replace('/');
        return;
      }
    }
    router.push('/unlock');
  };

  return (
    <Screen
      hero
      edges={['top', 'bottom']}
      testID="welcome-screen"
      footer={
        token ? (
          <View style={{ gap: 10 }}>
            <Button label={token.biometrics ? 'Entrar con Face ID' : 'Entrar con mi PIN'} icon={token.biometrics ? 'faceid' : 'lock'} onPress={() => void enter()} fullWidth testID="enter" />
            {token.biometrics ? <Button label="Usar PIN" variant="ghost" onPress={() => router.push('/unlock')} fullWidth /> : null}
          </View>
        ) : (
          <Button label="Activar mi FinToken" icon="shield" onPress={() => router.push('/onboarding')} fullWidth testID="start-onboarding" />
        )
      }
    >
      <View style={styles.top}>
        <Logo size={compact ? 30 : 38} />
      </View>
      <View style={styles.center}>
        <Illustration name="token" width={compact ? 220 : 300} />
        <AppText variant="h1" align="center" accessibilityRole="header">
          {token ? '¡Qué bueno verte!' : 'Tu banco, en tu bolsillo'}
        </AppText>
        <AppText tone="muted" align="center" style={{ maxWidth: 320 }}>
          {token
            ? 'Tu FinToken sigue activo en este teléfono. Entra en un toque.'
            : 'Activa tu FinToken: la llave digital que protege tus envíos y vive solo en este teléfono.'}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: 16, alignItems: 'flex-start' },
  center: { alignItems: 'center', gap: 12, paddingTop: 24 },
});
