import { memo } from 'react';
import { SvgXml } from 'react-native-svg';
import { ILLUSTRATIONS, type IllustrationName } from './illustrationData';

export type { IllustrationName };

export interface IllustrationProps {
  name: IllustrationName;
  width?: number;
}

function IllustrationBase({ name, width = 260 }: IllustrationProps) {
  const { viewBox, body } = ILLUSTRATIONS[name];
  const [, , w = 240, h = 190] = viewBox.split(' ').map(Number);
  const height = Math.round((width * h) / w);
  const xml = `<svg viewBox="${viewBox}" width="${width}" height="${height}">${body}</svg>`;
  return <SvgXml xml={xml} width={width} height={height} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
}

export const Illustration = memo(IllustrationBase);
