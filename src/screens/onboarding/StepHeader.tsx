import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppText, IconButton } from '@/components/atoms';
import { brand, useTheme } from '@/theme';

const COLORS = [brand.orange, brand.magenta, brand.teal];

/** "Paso n de 3" with the three brand-colour segments. */
export function StepHeader({ step }: { step: 1 | 2 | 3 }) {
  const t = useTheme();
  return (
    <View style={styles.row}>
      <IconButton icon="back" label="Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))} />
      <View style={{ flex: 1 }} accessible accessibilityLabel={`Paso ${step} de 3`}>
        <AppText variant="caption" tone="muted" style={{ marginBottom: 6 }}>
          Paso {step} de 3
        </AppText>
        <View style={styles.segs}>
          {COLORS.map((c, i) => (
            <View key={c} style={[styles.seg, { backgroundColor: i < step ? c : t.border }]} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  segs: { flexDirection: 'row', gap: 5 },
  seg: { flex: 1, height: 6, borderRadius: 3 },
});
