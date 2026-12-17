import { View } from 'react-native';
import { router } from 'expo-router';
import { AppText, Button, Illustration, Surface } from '@/components/atoms';
import { TokenCode } from '@/components/molecules';
import { Screen } from '@/components/organisms';
import { useResponsive } from '@/hooks/useResponsive';
import { useSessionStore } from '@/state';

export function TokenDoneScreen() {
  const { compact } = useResponsive();
  const token = useSessionStore((s) => s.token);
  const signIn = useSessionStore((s) => s.signIn);
  return (
    <Screen
      hero
      edges={['top', 'bottom']}
      testID="token-done"
      footer={
        <Button
          label="Entrar a FinBank"
          onPress={() => {
            signIn();
            router.replace('/');
          }}
          fullWidth
          testID="enter-app"
        />
      }
    >
      <View style={{ alignItems: 'center', gap: 12, paddingTop: 24 }}>
        <Illustration name="sent" width={compact ? 190 : 250} />
        <AppText variant="h1" align="center" accessibilityRole="header">
          ¡Tu FinToken está activo!
        </AppText>
        <AppText tone="muted" align="center" style={{ maxWidth: 320 }}>
          Este es tu código de seguridad. Cambia cada 30 segundos y solo vive en este teléfono.
        </AppText>
      </View>
      {token ? (
        <Surface style={{ padding: 20, marginTop: 20 }}>
          <TokenCode seed={token.seed} large />
        </Surface>
      ) : null}
    </Screen>
  );
}
