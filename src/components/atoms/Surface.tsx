import { View, type ViewProps } from 'react-native';
import { radius, useTheme } from '@/theme';

/** Flat card surface: no gradients, hairline border. */
export function Surface({ style, ...rest }: ViewProps) {
  const t = useTheme();
  return (
    <View
      style={[{ backgroundColor: t.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: t.border }, style]}
      {...rest}
    />
  );
}
