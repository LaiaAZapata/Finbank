import { useMemo, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, Chip, IconButton, Money, Skeleton, Surface, TextField } from '@/components/atoms';
import { CreditCard, ScreenHeader } from '@/components/molecules';
import { ErrorState, FiltersSheet, TransactionList, type ListLayout } from '@/components/organisms';
import {
  activeFilterCount,
  formatDate,
  formatMoney,
  maskAccountNumber,
  monthLong,
  type Account,
  type Currency,
  type DirectionFilter,
} from '@/domain';
import { useResponsive } from '@/hooks/useResponsive';
import { EMPTY_FILTERS, useTransactionFilters, type FilterState } from '@/hooks/useTransactionFilters';
import { useAccount, useCards, useMonthlySummary, useTransactionSearch } from '@/state';
import { radius, useTheme } from '@/theme';

export interface MovementsScreenProps {
  accountId: string;
  cardId?: string;
}

/** Movements of ONE account or card: the product chosen sits in the header, so there's no account filter. */
export function MovementsScreen({ accountId, cardId }: MovementsScreenProps) {
  const t = useTheme();
  const { width, gutter, maxWidth, columns } = useResponsive();
  const { account, isLoading: accountLoading, error: accountError, refetch: refetchAccount } = useAccount(accountId);
  const cards = useCards();
  const card = cards.data?.find((c) => (cardId ? c.id === cardId : c.accountId === accountId));
  const { filters, setFilters, query, setQuery, queryFilters, clear } = useTransactionFilters();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [layout, setLayout] = useState<ListLayout>(columns > 1 ? 'grid' : 'list');
  const search = useTransactionSearch(accountId, queryFilters);

  const items = useMemo(() => search.data?.pages.flatMap((p) => p.items) ?? [], [search.data]);
  const total = search.data?.pages[0]?.total;
  const currency: Currency = account?.currency ?? 'DOP';
  const contentWidth = Math.min(width, maxWidth) - gutter * 2;
  const count = activeFilterCount(queryFilters);

  if (accountError && !account) {
    return (
      <SafeAreaView style={[styles.fill, { backgroundColor: t.bg, paddingHorizontal: gutter }]}>
        <ScreenHeader title="Movimientos" />
        <ErrorState error={accountError} onRetry={() => void refetchAccount()} />
      </SafeAreaView>
    );
  }

  const header = (
    <View style={{ gap: 14, paddingBottom: 6 }}>
      <ScreenHeader
        title={card ? 'Movimientos de tu tarjeta' : 'Movimientos'}
        right={
          <IconButton
            icon={layout === 'list' ? 'grid' : 'list'}
            label={layout === 'list' ? 'Ver en cuadrícula' : 'Ver en lista'}
            onPress={() => setLayout((l) => (l === 'list' ? 'grid' : 'list'))}
          />
        }
      />
      {accountLoading || !account ? (
        <Skeleton height={160} radius={20} />
      ) : card ? (
        <View style={{ alignItems: 'center' }}>
          <CreditCard card={card} width={Math.min(contentWidth, 380)} />
        </View>
      ) : (
        <AccountHeader account={account} />
      )}
      {account ? <MonthSummary account={account} /> : null}

      <TextField
        icon="search"
        placeholder="Buscar por comercio o concepto"
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
        accessibilityLabel="Buscar movimientos"
        clearButtonMode="while-editing"
        testID="search-input"
      />

      <View style={styles.chipsRow}>
        <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Tipo de movimiento">
          {(['all', 'in', 'out'] as DirectionFilter[]).map((d) => (
            <Chip
              key={d}
              label={{ all: 'Todos', in: 'Ingresos', out: 'Gastos' }[d]}
              selected={filters.direction === d}
              onPress={() => setFilters((f) => ({ ...f, direction: d }))}
              testID={`direction-${d}`}
            />
          ))}
        </View>
        <Button
          label={count ? `Filtros (${count})` : 'Filtros'}
          icon="filter"
          variant="secondary"
          size="md"
          onPress={() => setSheetOpen(true)}
          testID="open-filters"
        />
      </View>

      <ActiveFilters filters={filters} currency={currency} onChange={setFilters} />
    </View>
  );

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: t.bg }]} edges={['top']} testID="movements-screen">
      <TransactionList
        header={header}
        transactions={items}
        accountId={accountId}
        currency={currency}
        total={total}
        loading={search.isLoading}
        error={search.error}
        onRetry={() => void search.refetch()}
        hasMore={search.hasNextPage}
        loadingMore={search.isFetchingNextPage}
        onEndReached={() => void search.fetchNextPage()}
        refreshing={search.isRefetching && !search.isFetchingNextPage}
        onRefresh={() => void search.refetch()}
        layout={layout}
        onClearFilters={count || query ? () => { clear(); setQuery(''); } : undefined}
        emptyTitle={count || query ? 'No encontramos movimientos' : 'Aún no hay movimientos'}
        onPressItem={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id, accountId } })}
      />
      <FiltersSheet
        key={sheetOpen ? 'filters-open' : 'filters-closed'}
        visible={sheetOpen}
        value={filters}
        currency={currency}
        onClose={() => setSheetOpen(false)}
        onApply={(f) => {
          setFilters(f);
          setSheetOpen(false);
        }}
      />
    </SafeAreaView>
  );
}

function AccountHeader({ account }: { account: Account }) {
  const [copied, setCopied] = useState(false);
  const title = account.alias ?? `Cuenta de ${account.type}`;
  const copy = async () => {
    await Clipboard.setStringAsync(account.number ?? account.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const share = () =>
    Share.share({
      message: `Mis datos FinBank\n${title}\nCuenta de ${account.type} en ${account.currency}\nNúmero: ${account.number ?? account.id}`,
    });
  return (
    <Surface style={styles.accountHeader} testID="account-header">
      <View style={[styles.stripe, { backgroundColor: account.currency === 'USD' ? '#37C3C8' : '#FF6A13' }]} />
      <AppText variant="label" tone="muted">
        {title} · {account.currency}
      </AppText>
      <Money variant="display" amount={account.balance} currency={account.currency} hideable numberOfLines={1} adjustsFontSizeToFit />
      <View style={styles.numberRow}>
        <AppText variant="body" tone="muted" selectable>
          {account.type === 'ahorros' ? 'Ahorros' : 'Corriente'} · {account.number ?? account.id}
        </AppText>
        <Button label={copied ? 'Copiado' : 'Copiar'} icon={copied ? 'check' : 'copy'} variant="ghost" size="md" onPress={() => void copy()} accessibilityLabel={`Copiar número de cuenta ${maskAccountNumber(account.number)}`} />
      </View>
      <View style={styles.actions}>
        <Button label="Compartir datos" icon="share" variant="secondary" size="md" onPress={() => void share()} style={{ flex: 1 }} />
        <Button label="Transferir" icon="send" size="md" onPress={() => router.push({ pathname: '/transfer', params: { from: account.id } })} style={{ flex: 1 }} />
      </View>
    </Surface>
  );
}

function MonthSummary({ account }: { account: Account }) {
  const t = useTheme();
  const accounts = useMemo(() => [account], [account]);
  const summary = useMonthlySummary(accounts, 1);
  const m = summary.data?.[0];
  return (
    <View style={[styles.summary, { backgroundColor: t.surfaceAlt }]} accessible accessibilityLabel={m ? `En ${monthLong(m.month)}: ingresos ${formatMoney(m.income, account.currency)}, gastos ${formatMoney(m.expense, account.currency)}` : 'Cargando resumen'}>
      <AppText variant="caption" tone="muted" style={{ flex: 1 }}>
        {m ? `En ${monthLong(m.month)}` : ' '}
      </AppText>
      {m ? (
        <>
          <AppText variant="caption" tone="income">
            ↙ {formatMoney(m.income, account.currency)}
          </AppText>
          <AppText variant="caption">↗ {formatMoney(m.expense, account.currency)}</AppText>
        </>
      ) : (
        <Skeleton width={140} height={12} />
      )}
    </View>
  );
}

function ActiveFilters({ filters, currency, onChange }: { filters: FilterState; currency: Currency; onChange: (f: FilterState) => void }) {
  const chips: { key: string; label: string; remove: () => void }[] = [];
  if (filters.datePreset !== 'all') {
    const label =
      filters.datePreset === 'range'
        ? `${filters.dateFrom ? formatDate(`${filters.dateFrom}T12:00:00`) : '…'} – ${filters.dateTo ? formatDate(`${filters.dateTo}T12:00:00`) : '…'}`
        : { today: 'Hoy', '7d': 'Últimos 7 días', month: 'Este mes' }[filters.datePreset];
    chips.push({ key: 'date', label, remove: () => onChange({ ...filters, datePreset: 'all', dateFrom: undefined, dateTo: undefined }) });
  }
  if (filters.minAmount != null || filters.maxAmount != null) {
    const min = filters.minAmount != null ? formatMoney(filters.minAmount, currency) : null;
    const max = filters.maxAmount != null ? formatMoney(filters.maxAmount, currency) : null;
    const label = min && max ? `${min} – ${max}` : min ? `Desde ${min}` : `Hasta ${max}`;
    chips.push({ key: 'amount', label, remove: () => onChange({ ...filters, minAmount: undefined, maxAmount: undefined }) });
  }
  if (!chips.length) return null;
  return (
    <View style={styles.chips} testID="active-filters">
      {chips.map((c) => (
        <Chip key={c.key} label={c.label} removable selected onPress={c.remove} />
      ))}
      <Button label="Limpiar" variant="ghost" size="md" onPress={() => onChange({ ...EMPTY_FILTERS, direction: filters.direction })} accessibilityLabel="Limpiar filtros" />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  chipsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  accountHeader: { padding: 16, paddingTop: 20, gap: 4, overflow: 'hidden' },
  stripe: { position: 'absolute', top: 0, left: 0, right: 0, height: 5 },
  numberRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 8, flexWrap: 'wrap' },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 10 },
});
