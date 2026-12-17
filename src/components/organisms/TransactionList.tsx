import { useMemo, type ReactElement } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { relativeDay, type Currency, type Transaction } from '@/domain';
import { useResponsive } from '@/hooks/useResponsive';
import { useTheme } from '@/theme';
import { AppText, Skeleton } from '../atoms';
import { TransactionRow } from '../molecules';
import { ErrorState, StateView } from './StateView';

export type ListLayout = 'list' | 'grid';

type Item = { kind: 'header'; key: string; label: string } | { kind: 'tx'; key: string; tx: Transaction };

export interface TransactionListProps {
  transactions: Transaction[];
  accountId: string;
  currency: Currency;
  total?: number;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  onEndReached?: () => void;
  hasMore?: boolean;
  loadingMore?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  layout?: ListLayout;
  header?: ReactElement;
  onPressItem?: (tx: Transaction) => void;
  emptyTitle?: string;
  emptyBody?: string;
  onClearFilters?: () => void;
}

/** Groups rows under "Hoy / Ayer / 14 dic" headers in list layout. */
export function groupByDay(transactions: Transaction[], now: Date = new Date()): Item[] {
  const out: Item[] = [];
  let last = '';
  for (const tx of transactions) {
    const label = relativeDay(tx.date, now);
    if (label !== last) {
      out.push({ kind: 'header', key: `h-${label}-${tx.id}`, label });
      last = label;
    }
    out.push({ kind: 'tx', key: tx.id, tx });
  }
  return out;
}

export function TransactionListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <View accessible accessibilityLabel="Cargando movimientos" testID="transactions-skeleton" style={{ gap: 14, paddingVertical: 8 }}>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={styles.skRow}>
          <Skeleton width={40} height={40} radius={20} />
          <View style={{ flex: 1, gap: 6 }}>
            <Skeleton width="60%" />
            <Skeleton width="40%" height={11} />
          </View>
          <Skeleton width={72} />
        </View>
      ))}
    </View>
  );
}

/** Infinite list (or grid on wide screens) with loading, error, empty and "loading more" states. */
export function TransactionList(props: TransactionListProps) {
  const {
    transactions, accountId, currency, total, loading, error, onRetry, onEndReached, hasMore, loadingMore,
    refreshing, onRefresh, layout = 'list', header, onPressItem, emptyTitle, emptyBody, onClearFilters,
  } = props;
  const t = useTheme();
  const { gutter, maxWidth, columns } = useResponsive();
  const grid = layout === 'grid';
  const numColumns = grid ? Math.max(2, columns) : 1;
  const items = useMemo<Item[]>(
    () => (grid ? transactions.map((tx) => ({ kind: 'tx' as const, key: tx.id, tx })) : groupByDay(transactions)),
    [transactions, grid],
  );

  const empty = loading ? (
    <TransactionListSkeleton />
  ) : error ? (
    <ErrorState error={error} onRetry={onRetry} />
  ) : (
    <StateView
      testID="empty-state"
      illustration="empty"
      title={emptyTitle ?? 'Sin movimientos'}
      body={emptyBody ?? 'Prueba con otras palabras o quita algunos filtros.'}
      actionLabel={onClearFilters ? 'Limpiar filtros' : undefined}
      onAction={onClearFilters}
    />
  );

  const footer =
    transactions.length > 0 ? (
      <View style={styles.footer} accessibilityLiveRegion="polite">
        {loadingMore ? <ActivityIndicator color={t.primary} /> : null}
        <AppText variant="caption" tone="subtle" align="center">
          {loadingMore ? 'Cargando más · ' : ''}
          {total != null ? `Mostrando ${transactions.length} de ${total}` : ''}
          {!hasMore && !loadingMore ? ' · No hay más movimientos' : ''}
        </AppText>
      </View>
    ) : null;

  return (
    <FlatList
      testID="transaction-list"
      key={`layout-${numColumns}`}
      data={items}
      numColumns={numColumns}
      keyExtractor={(i) => i.key}
      renderItem={({ item }) =>
        item.kind === 'header' ? (
          <AppText variant="overline" tone="subtle" style={styles.dayHeader} accessibilityRole="header">
            {item.label}
          </AppText>
        ) : (
          <TransactionRow transaction={item.tx} accountId={accountId} currency={currency} onPress={onPressItem} variant={grid ? 'tile' : 'row'} grouped={!grid} />
        )
      }
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ListFooterComponent={footer ?? undefined}
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (hasMore && !loadingMore && !error) onEndReached?.();
      }}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={t.primary} /> : undefined}
      contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: 120, width: '100%', maxWidth, alignSelf: 'center' }}
      columnWrapperStyle={numColumns > 1 ? { marginHorizontal: -5 } : undefined}
      initialNumToRender={12}
      windowSize={7}
      removeClippedSubviews
    />
  );
}

const styles = StyleSheet.create({
  skRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dayHeader: { marginTop: 14, marginBottom: 2 },
  footer: { paddingVertical: 18, gap: 8, alignItems: 'center' },
});
