import { Pressable, StyleSheet, View } from 'react-native';
import { PROFILE_KIND_LABEL, type UserProfile } from '@/domain';
import { radius, useTheme } from '@/theme';
import { AppText, Avatar, Icon, Skeleton } from '../atoms';
import { BottomSheet } from './BottomSheet';
import { ErrorState } from './StateView';

export interface ProfileSwitcherSheetProps {
  visible: boolean;
  onClose: () => void;
  profiles: UserProfile[] | undefined;
  activeId: string;
  onSelect: (profileId: string) => void;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
}

/** Bottom sheet to pick the active profile (personal, business, a child's account). */
export function ProfileSwitcherSheet({ visible, onClose, profiles, activeId, onSelect, loading, error, onRetry }: ProfileSwitcherSheetProps) {
  const t = useTheme();
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Cambiar de perfil" testID="profile-switcher">
      <AppText variant="caption" tone="muted" style={styles.hint}>
        Cada perfil tiene sus propias cuentas, tarjetas y movimientos.
      </AppText>
      {error && !profiles ? (
        <ErrorState error={error} onRetry={onRetry} testID="profiles-error" />
      ) : loading || !profiles ? (
        <View style={{ gap: 10 }} accessibilityLabel="Cargando perfiles">
          <Skeleton height={64} />
          <Skeleton height={64} />
        </View>
      ) : (
        <View accessibilityRole="radiogroup" accessibilityLabel="Perfiles" style={{ gap: 8 }}>
          {profiles.map((p) => {
            const selected = p.id === activeId;
            const kind = p.kind ? PROFILE_KIND_LABEL[p.kind] : undefined;
            return (
              <Pressable
                key={p.id}
                testID={`profile-option-${p.id}`}
                accessibilityRole="radio"
                accessibilityState={{ selected, checked: selected }}
                accessibilityLabel={kind ? `${p.name}, ${kind}` : p.name}
                onPress={() => onSelect(p.id)}
                style={({ pressed }) => [
                  styles.option,
                  { borderColor: selected ? t.primary : t.border, backgroundColor: selected ? t.primarySoft : t.surface },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Avatar uri={p.avatar || undefined} name={p.name} size={44} />
                <View style={{ flex: 1 }}>
                  <AppText variant="bodyStrong" numberOfLines={1}>
                    {p.name}
                  </AppText>
                  <AppText variant="caption" tone="muted" numberOfLines={1}>
                    {kind ? `${kind} · ${p.email}` : p.email}
                  </AppText>
                </View>
                {selected ? <Icon name="check" size={20} color={t.primary} /> : null}
              </Pressable>
            );
          })}
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  hint: { marginBottom: 12 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.md, borderWidth: 1.5, minHeight: 64 },
});
