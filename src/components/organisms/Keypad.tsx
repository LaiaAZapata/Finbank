import { Pressable, StyleSheet, View } from 'react-native';
import { fonts, radius, useTheme } from '@/theme';
import { AppText, Icon } from '../atoms';

export interface KeypadProps {
  onDigit: (d: string) => void;
  onDelete: () => void;
  disabled?: boolean;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

/** Numeric keypad for PINs: big targets, no system keyboard. */
export function Keypad({ onDigit, onDelete, disabled }: KeypadProps) {
  const t = useTheme();
  return (
    <View style={styles.grid}>
      {KEYS.map((k, i) =>
        k === '' ? (
          <View key={i} style={styles.key} />
        ) : (
          <Pressable
            key={i}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={k === 'del' ? 'Borrar' : k}
            onPress={() => (k === 'del' ? onDelete() : onDigit(k))}
            style={({ pressed }) => [styles.key, { backgroundColor: pressed ? t.surfaceAlt : 'transparent' }]}
            testID={`key-${k}`}
          >
            {k === 'del' ? <Icon name="back" size={24} color={t.text} /> : <AppText style={{ fontFamily: fonts.semibold, fontSize: 24, color: t.text }}>{k}</AppText>}
          </Pressable>
        ),
      )}
    </View>
  );
}

export function PinDots({ length, filled, error }: { length: number; filled: number; error?: boolean }) {
  const t = useTheme();
  return (
    <View style={styles.dots} accessible accessibilityLabel={`${filled} de ${length} dígitos`}>
      {Array.from({ length }, (_, i) => (
        <View key={i} style={[styles.dot, { borderColor: error ? t.danger : t.primary, backgroundColor: i < filled ? (error ? t.danger : t.primary) : 'transparent' }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', maxWidth: 320, alignSelf: 'center', width: '100%' },
  key: { width: '33.33%', height: 60, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg },
  dots: { flexDirection: 'row', gap: 16, justifyContent: 'center', marginVertical: 18 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
});
