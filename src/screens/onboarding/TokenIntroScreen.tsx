import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppText, Button, Icon, Illustration, Surface } from '@/components/atoms';
import { ScreenHeader } from '@/components/molecules';
import { Screen } from '@/components/organisms';
import { useResponsive } from '@/hooks/useResponsive';
import { useTheme, type Palette } from '@/theme';
import type { IconName } from '@/components/atoms';

const STEPS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'message', title: 'Confirma tu número', body: 'Te enviamos un código por SMS.' },
  { icon: 'lock', title: 'Crea tu PIN del token', body: '4 dígitos que solo tú sabes.' },
  { icon: 'faceid', title: 'Activa Face ID', body: 'Para confirmar envíos en un toque.' },
];

/** What the FinToken is and the three steps to activate it (simulated soft token). */
export function TokenIntroScreen() {
  const t = useTheme();
  const { compact } = useResponsive();
  return (
    <Screen hero edges={['top', 'bottom']} testID="token-intro" footer={<Button label="Empezar" onPress={() => router.push('/onboarding/sms')} fullWidth testID="intro-start" />}>
      <ScreenHeader title="FinToken" />
      <View style={{ alignItems: 'center' }}>
        <Illustration name="token" width={compact ? 180 : 240} />
      </View>
      <AppText variant="h1" accessibilityRole="header">
        Instala tu FinToken
      </AppText>
      <AppText tone="muted" style={{ marginTop: 4 }}>
        Genera un código nuevo cada 30 segundos para firmar tus operaciones. Es una simulación para esta demo.
      </AppText>
      <Surface style={styles.list}>
        {STEPS.map((s, i) => (
          <Step key={s.title} n={i + 1} {...s} t={t} />
        ))}
      </Surface>
    </Screen>
  );
}

function Step({ n, icon, title, body, t }: { n: number; icon: IconName; title: string; body: string; t: Palette }) {
  return (
    <View style={styles.step} accessible accessibilityLabel={`Paso ${n}: ${title}. ${body}`}>
      <View style={[styles.icon, { backgroundColor: t.primarySoft }]}>
        <Icon name={icon} size={20} color={t.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="caption" tone="muted">
          {body}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: 20, padding: 12, gap: 4 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
