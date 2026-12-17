import { Pressable, StyleSheet } from 'react-native';
import { radius, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /** Shows a ✕ and announces it as removable. */
  removable?: boolean;
  testID?: string;
}

export function Chip({ label, selected, onPress, removable, testID }: ChipProps) {
  const t = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole={removable ? 'button' : 'radio'}
      accessibilityState={removable ? undefined : { selected: !!selected, checked: !!selected }}
      accessibilityLabel={removable ? `Quitar filtro ${label}` : label}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.base,
        selected
          ? { backgroundColor: t.primary, borderColor: t.primary }
          : { backgroundColor: t.surface, borderColor: t.border },
        pressed && { opacity: 0.8 },
      ]}
    >
      <AppText variant="label" style={{ color: selected ? t.onPrimary : t.text }}>
        {label}
      </AppText>
      {removable ? <Icon name="close" size={14} color={selected ? t.onPrimary : t.textMuted} strokeWidth={2.4} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
