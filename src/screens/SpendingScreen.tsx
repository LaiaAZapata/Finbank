import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppText, Skeleton, Surface } from '@/components/atoms';
import { SectionHeader, TransactionRow } from '@/components/molecules';
import { ErrorState, IncomeExpenseChart, Screen, TransactionListSkeleton } from '@/components/organisms';
import { formatMoney, monthLong } from '@/domain';
import { useResponsive } from '@/hooks/useResponsive';
import { useAccounts, useMonthlySummary } from '@/state';

/** Income vs expense over time (DOP accounts) and the biggest expenses this month. */
export function SpendingScreen() {
  const { width, gutter, maxWidth } = useResponsive();
  const accounts = useAccounts();
  const dop = useMemo(() => accounts.data?.filter((a) => a.currency === 'DOP'), [accounts.data]);
  const summary = useMonthlySummary(dop, 6);
  const contentWidth = Math.min(width, maxWidth) - gutter * 2;
  const ids = useMemo(() => new Set(dop?.map((a) => a.id)), [dop]);
  const current = summary.data?.[summary.data.length - 1];

  const top = useMemo(() => {
    if (!summary.transactions || !current) return [];
    return summary.transactions
      .filter((tx) => {
        const d = new Date(tx.date);
        return d.getMonth() === current.month && d.getFullYear() === current.year && ids.has(tx.fromAccountId) && !ids.has(tx.toAccountId);
      })
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [summary.transactions, current, ids]);

  return (
    <Screen hero testID="spending-screen">
      <AppText variant="h1" accessibilityRole="header" style={styles.title}>
        Gastos
      </AppText>
      {summary.isError ? (
        <ErrorState error={summary.error} onRetry={() => void summary.refetch()} />
      ) : (
        <>
          <Surface style={styles.card}>
            {current ? (
              <View style={styles.kpis}>
                <Kpi label={`Ingresos de ${monthLong(current.month)}`} value={formatMoney(current.income, 'DOP')} tone="income" />
                <Kpi label="Gastos" value={formatMoney(current.expense, 'DOP')} />
                <Kpi label="Balance" value={formatMoney(current.income - current.expense, 'DOP', { sign: true })} tone={current.income >= current.expense ? 'income' : 'danger'} />
              </View>
            ) : (
              <Skeleton height={48} />
            )}
            {summary.data ? <IncomeExpenseChart data={summary.data} currency="DOP" width={contentWidth - 32} /> : <Skeleton height={200} />}
          </Surface>
          <View style={{ marginTop: 24 }}>
            <SectionHeader title="Mayores gastos del mes" />
            <Surface style={{ paddingHorizontal: 12, paddingVertical: 4 }}>
              {!summary.transactions ? (
                <TransactionListSkeleton rows={4} />
              ) : top.length === 0 ? (
                <AppText tone="muted" style={{ padding: 12 }}>
                  Aún no tienes gastos este mes.
                </AppText>
              ) : (
                top.map((tx) => (
                  <TransactionRow
                    key={tx.id}
                    transaction={tx}
                    accountId={tx.fromAccountId}
                    currency="DOP"
                    onPress={() => router.push({ pathname: '/transactions/[id]', params: { id: tx.id, accountId: tx.fromAccountId } })}
                  />
                ))
              )}
            </Surface>
          </View>
        </>
      )}
    </Screen>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone?: 'income' | 'danger' }) {
  return (
    <View style={{ flexGrow: 1, minWidth: 120 }}>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
      <AppText variant="h3" tone={tone ?? 'default'} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { paddingTop: 12, paddingBottom: 12 },
  card: { padding: 16, gap: 16 },
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
