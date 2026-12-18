import { memo } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useTheme } from '@/theme';
import { ICONS, type IconName } from './iconPaths';

export type { IconName };

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

function IconBase({ name, size = 22, color, strokeWidth = 2 }: IconProps) {
  const theme = useTheme();
  const xml = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
  // a11y props live on a View: react-native-svg on web forwards them to the DOM <svg>, which React rejects.
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
      <SvgXml xml={xml} width={size} height={size} color={color ?? theme.text} />
    </View>
  );
}

export const Icon = memo(IconBase);
