import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { secondsLeft, tokenCode } from '@/state/sessionStore';
import { fonts, useTheme } from '@/theme';
import { AppText } from '../atoms';

/** Rotating 6-digit FinToken code with a 30 s progress bar. */
export function TokenCode({ seed, large }: { seed: number; large?: boolean }) {
  const t = useTheme();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const code = tokenCode(seed, now);
  const left = secondsLeft(now);
  return (
    <View style={{ gap: 8 }} accessible accessibilityLabel={`Código FinToken ${code.split('').join(' ')}, cambia en ${left} segundos`} testID="token-code">
      <AppText style={{ fontFamily: fonts.black, fontSize: large ? 40 : 28, letterSpacing: large ? 8 : 5, color: t.text, textAlign: large ? 'center' : 'left' }}>
        {code.slice(0, 3)} {code.slice(3)}
      </AppText>
      <View style={[styles.track, { backgroundColor: t.surfaceAlt }]}>
        <View style={[styles.fill, { width: `${(left / 30) * 100}%`, backgroundColor: left <= 5 ? t.danger : t.primary }]} />
      </View>
      <AppText variant="caption" tone="subtle" align={large ? 'center' : 'left'}>
        Cambia en {left} s
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
});
