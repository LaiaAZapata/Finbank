import { Pressable, StyleSheet, View } from 'react-native';
import { maskAccountNumber, type Account } from '@/domain';
import { radius, useTheme } from '@/theme';
import { AppText, Icon, Money } from '../atoms';

export interface AccountCardProps {
  account: Account;
  width: number;
  onPress?: (account: Account) => void;
}

/** Flat account card for the "Mis cuentas" carousel. One accent stripe, no gradient. */
export function AccountCard({ account, width, onPress }: AccountCardProps) {
  const t = useTheme();
  const accent = account.currency === 'USD' ? '#37C3C8' : account.type === 'corriente' ? '#E6195C' : '#FF6A13';
  const title = account.alias ?? `Cuenta de ${account.type}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${account.type} ${account.currency}, ${maskAccountNumber(account.number)}. Ver movimientos`}
      onPress={() => onPress?.(account)}
      style={({ pressed }) => [
        styles.card,
        { width, backgroundColor: t.surface, borderColor: t.border },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={[styles.stripe, { backgroundColor: accent }]} />
      <View style={styles.head}>
        <AppText variant="label" tone="muted" numberOfLines={1} style={{ flex: 1 }}>
          {title}
        </AppText>
        <AppText variant="overline" tone="subtle">
          {account.currency}
        </AppText>
      </View>
      <Money variant="h2" amount={account.balance} currency={account.currency} hideable numberOfLines={1} adjustsFontSizeToFit />
      <View style={styles.head}>
        <AppText variant="caption" tone="subtle">
          {account.type === 'ahorros' ? 'Ahorros' : 'Corriente'} {maskAccountNumber(account.number)}
        </AppText>
        <Icon name="chevron" size={18} color={t.textSubtle} />
      </View>
    </Pressable>
  );
}

export function OpenAccountCard({ width, onPress }: { width: number; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Abrir una cuenta nueva"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        styles.open,
        { width, borderColor: t.border },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={[styles.plus, { backgroundColor: t.primarySoft }]}>
        <Icon name="plus" size={20} color={t.primary} />
      </View>
      <AppText variant="label" tone="primary">
        Abrir cuenta
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: 1, padding: 16, paddingTop: 20, gap: 6, overflow: 'hidden' },
  stripe: { position: 'absolute', top: 0, left: 0, right: 0, height: 5 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  open: { borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 8 },
  plus: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
