import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';

export interface IconButtonProps {
  icon: IconName;
  label: string;
  onPress?: () => void;
  tone?: 'surface' | 'plain' | 'primary';
  size?: number;
  style?: StyleProp<ViewStyle>;
  badge?: boolean;
}

/** 44pt minimum touch target, always labelled for screen readers. */
export function IconButton({ icon, label, onPress, tone = 'surface', size = 44, style, badge }: IconButtonProps) {
  const t = useTheme();
  const bg = tone === 'surface' ? t.surface : tone === 'primary' ? t.primarySoft : 'transparent';
  const fg = tone === 'primary' ? t.primary : t.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.base,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
        tone === 'surface' && { borderWidth: 1, borderColor: t.border },
        pressed && { opacity: 0.7 },
        style,
      ]}
    >
      <Icon name={icon} size={Math.round(size * 0.48)} color={fg} />
      {badge ? <View style={[styles.badge, { backgroundColor: t.danger, borderColor: bg === 'transparent' ? t.bg : bg }]} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 9, right: 10, width: 9, height: 9, borderRadius: 5, borderWidth: 2 },
});
