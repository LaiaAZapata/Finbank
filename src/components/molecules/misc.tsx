import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { radius, useTheme } from '@/theme';
import { AppText, Icon, IconButton, type IconName } from '../atoms';

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.section}>
      <AppText variant="h3" accessibilityRole="header">
        {title}
      </AppText>
      {action ? (
        <Pressable accessibilityRole="link" onPress={onAction} hitSlop={10}>
          <AppText variant="label" tone="primary">
            {action}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function QuickAction({ icon, label, onPress }: { icon: IconName; label: string; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.qa, pressed && { opacity: 0.7 }]}>
      <View style={[styles.qaIcon, { backgroundColor: t.surface, borderColor: t.border }]}>
        <Icon name={icon} size={22} color={t.primary} />
      </View>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </Pressable>
  );
}

export function ScreenHeader({ title, onBack, right }: { title?: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <View style={styles.header}>
      <IconButton icon="back" label="Volver" onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))} />
      <AppText variant="h3" accessibilityRole="header" style={styles.headerTitle} numberOfLines={1}>
        {title ?? ''}
      </AppText>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

export function Dots({ count, index }: { count: number; index: number }) {
  const t = useTheme();
  if (count < 2) return null;
  return (
    <View style={styles.dots} accessibilityLabel={`Elemento ${index + 1} de ${count}`}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, { backgroundColor: i === index ? t.primary : t.border, width: i === index ? 18 : 7 }]} />
      ))}
    </View>
  );
}

export function InfoRow({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <View style={styles.info} accessible accessibilityLabel={`${label}: ${value ?? ''}`}>
      <AppText variant="caption" tone="subtle">
        {label}
      </AppText>
      {children ?? (
        <AppText variant="bodyStrong" style={{ flexShrink: 1, textAlign: 'right' }}>
          {value}
        </AppText>
      )}
    </View>
  );
}

export function ListItem({ icon, title, subtitle, onPress, right, danger }: { icon: IconName; title: string; subtitle?: string; onPress?: () => void; right?: React.ReactNode; danger?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.item, pressed && { backgroundColor: t.surfaceAlt }]}
    >
      <View style={[styles.itemIcon, { backgroundColor: danger ? t.dangerSoft : t.primarySoft }]}>
        <Icon name={icon} size={20} color={danger ? t.danger : t.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" tone={danger ? 'danger' : 'default'}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="subtle">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right ?? (onPress ? <Icon name="chevron" size={18} color={t.textSubtle} /> : null)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  qa: { flex: 1, alignItems: 'center', gap: 6, minWidth: 64 },
  qaIcon: { width: 54, height: 54, borderRadius: radius.lg, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  headerTitle: { flex: 1, textAlign: 'center' },
  headerRight: { minWidth: 44, alignItems: 'flex-end' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  dot: { height: 7, borderRadius: 4 },
  info: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16, paddingVertical: 10 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 4, borderRadius: radius.md, minHeight: 56 },
  itemIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
