import { memo } from 'react';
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
  return <SvgXml xml={xml} width={size} height={size} color={color ?? theme.text} accessibilityElementsHidden importantForAccessibility="no" />;
}

export const Icon = memo(IconBase);
