import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { AppText, Illustration } from '@/components/atoms';
import { Keypad, PinDots, Screen } from '@/components/organisms';
import { useResponsive } from '@/hooks/useResponsive';
import { useOnboardingStore } from '@/state';
import { StepHeader } from './StepHeader';

const LENGTH = 4;
const WEAK = ['0000', '1111', '1234', '4321', '2222', '9999'];

/** Create + confirm the token PIN. */
export function PinScreen() {
  const { compact, height } = useResponsive();
  const setPin = useOnboardingStore((s) => s.setPin);
  const [first, setFirst] = useState<string | null>(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();

  const onDigit = (d: string) => {
    if (value.length >= LENGTH) return;
    const next = value + d;
    setValue(next);
    setError(undefined);
    if (next.length < LENGTH) return;
    setTimeout(() => {
      if (first === null) {
        if (WEAK.includes(next)) {
          setError('Ese PIN es muy fácil de adivinar. Prueba con otro.');
          setValue('');
          return;
        }
        setFirst(next);
        setValue('');
      } else if (next === first) {
        setPin(next);
        router.push('/onboarding/biometrics');
      } else {
        setError('Los PIN no coinciden. Empecemos de nuevo.');
        setFirst(null);
        setValue('');
      }
    }, 150);
  };

  return (
    <Screen hero edges={['top', 'bottom']} testID="pin-screen">
      <StepHeader step={2} />
      {height > 640 ? (
        <View style={{ alignItems: 'center' }}>
          <Illustration name="pin" width={compact ? 150 : 210} />
        </View>
      ) : null}
      <AppText variant="h1" accessibilityRole="header">
        {first === null ? 'Crea el PIN de tu token' : 'Confírmalo'}
      </AppText>
      <AppText tone="muted">{first === null ? 'Lo usarás si Face ID no está disponible.' : 'Escribe el mismo PIN otra vez.'}</AppText>
      <PinDots length={LENGTH} filled={value.length} error={!!error} />
      <AppText variant="caption" tone="danger" align="center" accessibilityLiveRegion="assertive" style={{ minHeight: 20 }}>
        {error ?? ''}
      </AppText>
      <Keypad onDigit={onDigit} onDelete={() => setValue((v) => v.slice(0, -1))} />
    </Screen>
  );
}
