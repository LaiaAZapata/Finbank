import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { radius, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: ButtonVariant;
  icon?: IconName;
  loading?: boolean;
  fullWidth?: boolean;
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, variant = 'primary', icon, loading, disabled, fullWidth, size = 'lg', style, ...rest }: ButtonProps) {
  const t = useTheme();
  const bg = { primary: t.primary, secondary: t.primarySoft, ghost: 'transparent', danger: t.danger }[variant];
  const fg = { primary: t.onPrimary, secondary: t.primary, ghost: t.primary, danger: '#FFFFFF' }[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg, minHeight: size === 'lg' ? 54 : 44, paddingHorizontal: size === 'lg' ? 22 : 16 },
        variant === 'ghost' && { borderWidth: 1.5, borderColor: t.border },
        fullWidth && styles.full,
        inactive && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={20} color={fg} /> : null}
          <AppText variant="bodyStrong" style={{ color: fg }}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  full: { alignSelf: 'stretch' },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
