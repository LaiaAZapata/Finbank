import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppText, Button, Icon, Illustration, TextField } from '@/components/atoms';
import { Screen } from '@/components/organisms';
import { useResponsive } from '@/hooks/useResponsive';
import { DEMO_PHONE_TAIL, DEMO_SMS_CODE } from '@/state';
import { radius, useTheme } from '@/theme';
import { StepHeader } from './StepHeader';

export function SmsScreen() {
  const t = useTheme();
  const { compact } = useResponsive();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [showSms, setShowSms] = useState(false);
  const [resendIn, setResendIn] = useState(30);

  useEffect(() => {
    const id = setTimeout(() => setShowSms(true), 1200);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [resendIn]);

  const verify = () => {
    if (code === DEMO_SMS_CODE) {
      setError(undefined);
      router.push('/onboarding/pin');
    } else {
      setError('Ese código no coincide. Revisa el SMS e inténtalo otra vez.');
    }
  };

  return (
    <Screen hero edges={['top', 'bottom']} testID="sms-screen" footer={<Button label="Verificar" onPress={verify} disabled={code.length !== 6} fullWidth testID="verify-sms" />}>
      <StepHeader step={1} />
      {showSms ? (
        <View style={[styles.sms, { backgroundColor: t.surface, borderColor: t.border }]} accessibilityLiveRegion="polite" accessible accessibilityLabel={`SMS de FinBank: tu código es ${DEMO_SMS_CODE.split('').join(' ')}`}>
          <Icon name="message" size={18} color={t.primary} />
          <AppText variant="caption" style={{ flex: 1 }}>
            <AppText variant="caption" style={{ fontFamily: 'Poppins_600SemiBold' }}>FinBank: </AppText>
            tu código es {DEMO_SMS_CODE}. No lo compartas con nadie.
          </AppText>
        </View>
      ) : null}
      <View style={{ alignItems: 'center' }}>
        <Illustration name="sms" width={compact ? 170 : 230} />
      </View>
      <AppText variant="h1" accessibilityRole="header">
        Revisa tus mensajes
      </AppText>
      <AppText tone="muted" style={{ marginBottom: 16 }}>
        Enviamos un código de 6 dígitos al número terminado en {DEMO_PHONE_TAIL}.
      </AppText>
      <TextField
        label="Código SMS"
        value={code}
        onChangeText={(v) => {
          setCode(v.replace(/\D/g, '').slice(0, 6));
          setError(undefined);
        }}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={6}
        placeholder="••••••"
        error={error}
        style={styles.code}
        testID="sms-input"
      />
      <Button
        label={resendIn > 0 ? `Reenviar código en ${resendIn} s` : 'Reenviar código'}
        variant="ghost"
        size="md"
        disabled={resendIn > 0}
        onPress={() => {
          setResendIn(30);
          setShowSms(false);
          setTimeout(() => setShowSms(true), 1200);
        }}
        style={{ marginTop: 12, alignSelf: 'flex-start' }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sms: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radius.md, borderWidth: 1, marginBottom: 8 },
  code: { fontSize: 24, letterSpacing: 10, fontFamily: 'Poppins_700Bold' },
});
