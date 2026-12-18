import { memo } from 'react';
import { View } from 'react-native';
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
  // a11y props live on a View: react-native-svg on web forwards them to the DOM <svg>, which React rejects.
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SvgXml xml={xml} width={width} height={height} />
    </View>
  );
}

export const Illustration = memo(IllustrationBase);
