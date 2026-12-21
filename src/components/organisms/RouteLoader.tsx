import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { brand, useTheme } from '@/theme';
import { LogoMark } from '../atoms';

const DOTS = [brand.orange, brand.magenta, brand.teal];

/** Brand loader shown over the screen while navigating. It lets touches through. */
export function RouteLoader({ visible }: { visible: boolean }) {
  const t = useTheme();
  const [opacity] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(opacity, { toValue: visible ? 1 : 0, duration: visible ? 120 : 220, useNativeDriver: true }).start();
  }, [visible, opacity]);

  useEffect(() => {
    if (!visible) return;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => {
      loop.stop();
      pulse.setValue(0);
    };
  }, [visible, pulse]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.wrap, { backgroundColor: t.bg, opacity }]}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'yes' : 'no-hide-descendants'}
      testID="route-loader"
    >
      <View accessible accessibilityRole="progressbar" accessibilityLabel="Cargando" style={styles.center}>
        <LogoMark size={64} />
        <View style={styles.dots}>
          {DOTS.map((color, i) => {
            const phase = 0.05 + i * 0.2;
            const lift = pulse.interpolate({
              inputRange: [0, phase, phase + 0.2, phase + 0.4, 1],
              outputRange: [0, 0, -8, 0, 0],
              extrapolate: 'clamp',
            });
            return <Animated.View key={color} style={[styles.dot, { backgroundColor: color, transform: [{ translateY: lift }] }]} />;
          })}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  center: { alignItems: 'center', gap: 18 },
  dots: { flexDirection: 'row', gap: 8, height: 20, alignItems: 'flex-end' },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
