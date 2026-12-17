import { useEffect, useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '@/hooks/useResponsive';
import { radius, useTheme } from '@/theme';
import { AppText, IconButton } from '../atoms';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Brand stripe on top of the sheet (confirm transfer). */
  accent?: boolean;
  testID?: string;
}

/** Modal sheet from the bottom, dims the screen behind it. Built on RN Modal (no extra deps). */
export function BottomSheet({ visible, onClose, title, children, footer, accent, testID }: BottomSheetProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { height, maxWidth } = useResponsive();
  const [y] = useState(() => new Animated.Value(400));

  useEffect(() => {
    if (visible) Animated.spring(y, { toValue: 0, useNativeDriver: true, bounciness: 3 }).start();
    else y.setValue(400);
  }, [visible, y]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: t.overlay }]} onPress={onClose} accessibilityLabel="Cerrar" accessibilityRole="button" />
        <Animated.View
          testID={testID}
          accessibilityViewIsModal
          style={[
            styles.sheet,
            { backgroundColor: t.surface, maxHeight: height * 0.92, paddingBottom: Math.max(insets.bottom, 16), maxWidth, transform: [{ translateY: y }] },
          ]}
        >
          {accent ? (
            <View style={styles.accent}>
              <View style={[styles.accentSeg, { backgroundColor: '#FF6A13' }]} />
              <View style={[styles.accentSeg, { backgroundColor: '#E6195C' }]} />
              <View style={[styles.accentSeg, { backgroundColor: '#37C3C8' }]} />
            </View>
          ) : null}
          <View style={[styles.grabber, { backgroundColor: t.border }]} />
          <View style={styles.head}>
            <AppText variant="h2" accessibilityRole="header" style={{ flex: 1 }}>
              {title}
            </AppText>
            <IconButton icon="close" label="Cerrar" onPress={onClose} size={40} />
          </View>
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" bounces={false}>
            {children}
          </ScrollView>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { width: '100%', borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, overflow: 'hidden' },
  accent: { flexDirection: 'row', height: 5 },
  accentSeg: { flex: 1 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, marginTop: 8 },
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  body: { paddingHorizontal: 20, paddingBottom: 12, gap: 16 },
  footer: { paddingHorizontal: 20, paddingTop: 8, gap: 10 },
});
