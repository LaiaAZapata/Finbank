import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useResponsive } from '@/hooks/useResponsive';
import { useTheme } from '@/theme';

export interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  /** Soft brand-blue wash behind the top of the screen (hero). */
  hero?: boolean;
  edges?: Edge[];
  contentStyle?: ScrollViewProps['contentContainerStyle'];
  refreshControl?: ScrollViewProps['refreshControl'];
  footer?: ReactNode;
  testID?: string;
}

/** Safe area + gutters + max width (large screens) + optional hero wash. */
export function Screen({ children, scroll = true, hero, edges = ['top'], contentStyle, refreshControl, footer, testID }: ScreenProps) {
  const t = useTheme();
  const { gutter, maxWidth } = useResponsive();
  const inner = [{ paddingHorizontal: gutter, width: '100%' as const, maxWidth, alignSelf: 'center' as const }, contentStyle];
  return (
    <View style={[styles.fill, { backgroundColor: t.bg }]} testID={testID}>
      {hero ? (
        <Svg style={styles.hero} width="100%" height={360} pointerEvents="none">
          <Defs>
            <LinearGradient id="hero" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={t.heroFrom} />
              <Stop offset="1" stopColor={t.heroTo} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height={360} fill="url(#hero)" />
        </Svg>
      ) : null}
      <SafeAreaView edges={edges} style={styles.fill}>
        {scroll ? (
          <ScrollView contentContainerStyle={[inner, styles.scroll]} refreshControl={refreshControl} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.fill, ...inner]}>{children}</View>
        )}
        {footer ? <View style={[{ paddingHorizontal: gutter, width: '100%', maxWidth, alignSelf: 'center' }, styles.footer]}>{footer}</View> : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  hero: { position: 'absolute', top: 0, left: 0, right: 0 },
  scroll: { paddingBottom: 120 },
  footer: { paddingVertical: 12 },
});
