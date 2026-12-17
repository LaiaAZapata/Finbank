import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { brand, fonts } from '@/theme';
import { AppText } from './AppText';

/** Profile photo with an initials fallback when there's no image or it fails to load (offline). */
export function Avatar({ uri, name, size = 44 }: { uri?: string; name: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: size / 2 }]} accessible={false}>
      <AppText style={{ color: '#FFFFFF', fontFamily: fonts.bold, fontSize: size * 0.38, lineHeight: size * 0.5 }}>{initials}</AppText>
      {uri && !failed ? (
        <Image source={{ uri }} onError={() => setFailed(true)} style={[StyleSheet.absoluteFill, { borderRadius: size / 2 }]} accessibilityIgnoresInvertColors />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: brand.blue, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
