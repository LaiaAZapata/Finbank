import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { channelLabel, directionFor, formatDate, formatMoney, type Currency, type Transaction } from '@/domain';
import { radius, useTheme } from '@/theme';
import { AppText, Icon } from '../atoms';

export interface TransactionRowProps {
  transaction: Transaction;
  /** Account the list belongs to; decides income vs outcome. */
  accountId: string;
  currency: Currency;
  onPress?: (tx: Transaction) => void;
  variant?: 'row' | 'tile';
  /** True when shown under a day header. */
  grouped?: boolean;
}

/**
 * Only an income (↙) or outcome (↗) arrow: the app can't reliably know a merchant's category,
 * so there are no category icons. The subtitle shows how the money moved.
 */
function TransactionRowBase({ transaction: tx, accountId, currency, onPress, variant = 'row', grouped }: TransactionRowProps) {
  const t = useTheme();
  const dir = directionFor(tx, accountId);
  const isIn = dir === 'in';
  const amount = formatMoney(isIn ? tx.amount : -tx.amount, currency, { sign: true });
  const title = tx.counterparty || tx.description;
  // In the grouped list the day header already shows the date, so rows show the time instead.
  const d = new Date(tx.date);
  const time = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'a. m.' : 'p. m.'}`;
  const meta = `${channelLabel(tx)} · ${variant === 'tile' || !grouped ? formatDate(tx.date) : time}`;
  const a11y = `${isIn ? 'Ingreso' : 'Gasto'} ${title}, ${amount}, ${meta}`;

  const icon = (
    <View style={[styles.icon, { backgroundColor: isIn ? t.successSoft : t.surfaceAlt }]}>
      <Icon name={isIn ? 'in' : 'out'} size={18} color={isIn ? t.income : t.text} strokeWidth={2.4} />
    </View>
  );

  if (variant === 'tile') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={a11y}
        onPress={() => onPress?.(tx)}
        style={({ pressed }) => [styles.tile, { backgroundColor: t.surface, borderColor: t.border }, pressed && { opacity: 0.8 }]}
      >
        {icon}
        <AppText variant="bodyStrong" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="caption" tone="subtle" numberOfLines={1}>
          {meta}
        </AppText>
        <AppText variant="bodyStrong" tone={isIn ? 'income' : 'default'}>
          {amount}
        </AppText>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={() => onPress?.(tx)}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: t.surfaceAlt }]}
    >
      {icon}
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="caption" tone="subtle" numberOfLines={1}>
          {meta}
        </AppText>
      </View>
      <AppText variant="bodyStrong" tone={isIn ? 'income' : 'default'}>
        {amount}
      </AppText>
    </Pressable>
  );
}

export const TransactionRow = memo(TransactionRowBase);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 4, minHeight: 60, borderRadius: radius.md },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 1 },
  tile: { flex: 1, borderWidth: 1, borderRadius: radius.lg, padding: 14, gap: 4, margin: 5 },
});
