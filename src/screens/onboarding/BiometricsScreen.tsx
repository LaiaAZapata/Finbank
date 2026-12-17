import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { AppText, Button, Illustration } from '@/components/atoms';
import { Screen } from '@/components/organisms';
import { confirmWithBiometrics } from '@/hooks/useBiometricConfirm';
import { useResponsive } from '@/hooks/useResponsive';
import { useOnboardingStore, useSessionStore } from '@/state';
import { StepHeader } from './StepHeader';

export function BiometricsScreen() {
  const { compact } = useResponsive();
  const pin = useOnboardingStore((s) => s.pin);
  const resetOnboarding = useOnboardingStore((s) => s.reset);
  const activateToken = useSessionStore((s) => s.activateToken);
  const [busy, setBusy] = useState(false);

  const finish = async (biometrics: boolean) => {
    setBusy(true);
    const ok = biometrics ? await confirmWithBiometrics('Activa Face ID para FinBank') : true;
    setBusy(false);
    if (!ok) return;
    activateToken({ biometrics, pin: pin || '0000' });
    resetOnboarding();
    router.replace('/onboarding/done');
  };

  return (
    <Screen
      hero
      edges={['top', 'bottom']}
      testID="biometrics-screen"
      footer={
        <View style={{ gap: 10 }}>
          <Button label="Activar Face ID" icon="faceid" loading={busy} onPress={() => void finish(true)} fullWidth testID="enable-biometrics" />
          <Button label="Ahora no, usaré mi PIN" variant="ghost" onPress={() => void finish(false)} fullWidth disabled={busy} />
        </View>
      }
    >
      <StepHeader step={3} />
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <Illustration name="face" width={compact ? 190 : 260} />
      </View>
      <AppText variant="h1" accessibilityRole="header">
        Confirma con tu cara
      </AppText>
      <AppText tone="muted">Con Face ID apruebas envíos y entras a la app sin escribir tu PIN. Puedes cambiarlo cuando quieras.</AppText>
    </Screen>
  );
}
