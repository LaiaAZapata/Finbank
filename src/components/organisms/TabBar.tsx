import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, radius, useTheme } from '@/theme';
import { AppText, Icon, type IconName } from '../atoms';

const TABS: Record<string, { icon: IconName; label: string }> = {
  index: { icon: 'home', label: 'Inicio' },
  products: { icon: 'grid', label: 'Productos' },
  spending: { icon: 'chart', label: 'Gastos' },
  profile: { icon: 'user', label: 'Perfil' },
};

/** Four tabs plus the centre "$" button that opens a transfer. */
export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const routes = state.routes.filter((r) => TABS[r.name]);
  const half = Math.ceil(routes.length / 2);

  const renderTab = (route: (typeof state.routes)[number]) => {
    const meta = TABS[route.name];
    if (!meta) return null;
    const focused = state.routes[state.index]?.key === route.key;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={meta.label}
        onPress={() => {
          if (!focused) navigateToTab(route.key);
        }}
        style={styles.tab}
      >
        <Icon name={meta.icon} size={22} color={focused ? t.primary : t.textSubtle} />
        <AppText variant="caption" style={{ color: focused ? t.primary : t.textSubtle, fontFamily: focused ? fonts.semibold : fonts.medium, fontSize: 11 }}>
          {meta.label}
        </AppText>
      </Pressable>
    );
  };

  return (
    <View style={[styles.bar, { backgroundColor: t.tabBar, borderTopColor: t.border, paddingBottom: Math.max(insets.bottom, 8) }]}>
      {routes.slice(0, half).map(renderTab)}
      <View style={styles.fabSlot}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Enviar dinero"
          onPress={() => router.push('/transfer')}
          style={({ pressed }) => [styles.fab, { backgroundColor: t.primary, borderColor: t.bg }, pressed && { transform: [{ scale: 0.95 }] }]}
          testID="fab-transfer"
        >
          <AppText style={{ color: t.onPrimary, fontFamily: fonts.black, fontSize: 26, lineHeight: 32 }}>$</AppText>
        </Pressable>
      </View>
      {routes.slice(half).map(renderTab)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'flex-end', borderTopWidth: 1, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', gap: 2, minHeight: 48, justifyContent: 'center' },
  fabSlot: { width: 76, alignItems: 'center' },
  fab: {
    width: 62,
    height: 62,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -30,
    borderWidth: 5,
  },
});
