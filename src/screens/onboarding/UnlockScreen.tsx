import { useState } from 'react';
import { router } from 'expo-router';
import { AppText, Button } from '@/components/atoms';
import { ScreenHeader } from '@/components/molecules';
import { Keypad, PinDots, Screen } from '@/components/organisms';
import { confirmWithBiometrics } from '@/hooks/useBiometricConfirm';
import { useSessionStore, verifyPin } from '@/state';

const MAX_ATTEMPTS = 5;

/** Sign back in on a device that already has the FinToken. */
export function UnlockScreen() {
  const token = useSessionStore((s) => s.token);
  const signIn = useSessionStore((s) => s.signIn);
  const resetDevice = useSessionStore((s) => s.resetDevice);
  const [value, setValue] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState<string>();

  const enter = () => {
    signIn();
    router.replace('/');
  };

  const onDigit = (d: string) => {
    if (!token || value.length >= 4) return;
    const next = value + d;
    setValue(next);
    setError(undefined);
    if (next.length < 4) return;
    setTimeout(() => {
      if (verifyPin(token, next)) return enter();
      const left = MAX_ATTEMPTS - attempts - 1;
      setAttempts((a) => a + 1);
      setValue('');
      if (left <= 0) {
        resetDevice();
        router.replace('/welcome');
        return;
      }
      setError(`PIN incorrecto. Te quedan ${left} intentos.`);
    }, 150);
  };

  return (
    <Screen hero edges={['top', 'bottom']} testID="unlock-screen">
      <ScreenHeader title="Entrar" />
      <AppText variant="h1" accessibilityRole="header" style={{ marginTop: 12 }}>
        Escribe tu PIN
      </AppText>
      <AppText tone="muted">El PIN de tu FinToken, de 4 dígitos.</AppText>
      <PinDots length={4} filled={value.length} error={!!error} />
      <AppText variant="caption" tone="danger" align="center" accessibilityLiveRegion="assertive" style={{ minHeight: 20 }}>
        {error ?? ''}
      </AppText>
      <Keypad onDigit={onDigit} onDelete={() => setValue((v) => v.slice(0, -1))} />
      {token?.biometrics ? (
        <Button label="Usar Face ID" icon="faceid" variant="ghost" onPress={() => void confirmWithBiometrics('Entra a FinBank').then((ok) => ok && enter())} style={{ marginTop: 12 }} />
      ) : null}
    </Screen>
  );
}
