import { useMemo, useState } from 'react';
import { Alert, Image, RefreshControl, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { router } from 'expo-router';
import { AppText, IconButton, Money, Skeleton, Surface } from '@/components/atoms';
import { AccountCard, CreditCard, Dots, OpenAccountCard, QuickAction, SectionHeader, TransactionRow } from '@/components/molecules';
import { ErrorState, IncomeExpenseChart, Screen, TransactionListSkeleton } from '@/components/organisms';
import type { Card } from '@/domain';
import { useResponsive } from '@/hooks/useResponsive';
import { useAccounts, useCards, useMonthlySummary, usePreferencesStore, useProfile, useRecentTransactions } from '@/state';
import { radius, useTheme } from '@/theme';

export function HomeScreen() {
  const t = useTheme();
  const { width, gutter, maxWidth, compact } = useResponsive();
  const contentWidth = Math.min(width, maxWidth) - gutter * 2;
  const profile = useProfile();
  const accounts = useAccounts();
  const cards = useCards();
  const dopAccounts = useMemo(() => accounts.data?.filter((a) => a.currency === 'DOP'), [accounts.data]);
  const summary = useMonthlySummary(dopAccounts, compact ? 4 : 6);
  const hideBalances = usePreferencesStore((s) => s.hideBalances);
  const toggleBalances = usePreferencesStore((s) => s.toggleBalances);
  const [cardIndex, setCardIndex] = useState(0);

  const totalDop = dopAccounts?.reduce((sum, a) => sum + a.balance, 0) ?? 0;
  const totalUsd = accounts.data?.filter((a) => a.currency === 'USD').reduce((sum, a) => sum + a.balance, 0) ?? 0;
  const accountCardWidth = Math.min(220, contentWidth * 0.72);
  const firstName = profile.data?.name.split(' ')[0] ?? '';

  const refreshing = accounts.isRefetching || cards.isRefetching;
  const onRefresh = () => {
    void accounts.refetch();
    void cards.refetch();
    void summary.refetch();
  };

  if (accounts.isError && !accounts.data) {
    return (
      <Screen hero>
        <ErrorState error={accounts.error} onRetry={() => void accounts.refetch()} />
      </Screen>
    );
  }

  const comingSoon = (what: string) => Alert.alert(what, 'Esta función no forma parte de la prueba técnica. Por ahora puedes enviar dinero con el botón $.');

  return (
    <Screen hero refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.primary} />} testID="home-screen">
      <View style={styles.header}>
        {profile.data ? (
          <Image source={{ uri: profile.data.avatar }} style={[styles.avatar, { borderColor: t.surface }]} accessibilityIgnoresInvertColors accessible={false} />
        ) : (
          <Skeleton width={44} height={44} radius={22} />
        )}
        <View style={{ flex: 1 }}>
          <AppText variant="caption" tone="muted">
            Hola,
          </AppText>
          <AppText variant="h2" numberOfLines={1}>
            {firstName || ' '}
          </AppText>
        </View>
        <IconButton icon={hideBalances ? 'eyeOff' : 'eye'} label={hideBalances ? 'Mostrar saldos' : 'Ocultar saldos'} onPress={toggleBalances} />
        <IconButton icon="bell" label="Notificaciones" badge onPress={() => comingSoon('Notificaciones')} />
      </View>

      <Surface style={styles.hero}>
        <AppText variant="label" tone="muted">
          Disponible total
        </AppText>
        {accounts.isLoading ? (
          <Skeleton width="70%" height={36} />
        ) : (
          <Money variant="display" amount={totalDop} currency="DOP" hideable numberOfLines={1} adjustsFontSizeToFit testID="total-balance" />
        )}
        {totalUsd > 0 ? (
          <View style={styles.usd}>
            <AppText variant="caption" tone="subtle">
              y en dólares
            </AppText>
            <Money variant="label" amount={totalUsd} currency="USD" hideable />
          </View>
        ) : null}
        <View style={[styles.divider, { backgroundColor: t.border }]} />
        {summary.data ? (
          <IncomeExpenseChart data={summary.data} currency="DOP" width={contentWidth - 32} height={compact ? 110 : 140} />
        ) : summary.isError ? (
          <AppText variant="caption" tone="subtle">
            No pudimos cargar el gráfico.
          </AppText>
        ) : (
          <Skeleton height={compact ? 140 : 180} />
        )}
      </Surface>

      <View style={styles.block}>
        <SectionHeader title="Mis cuentas" />
        {accounts.isLoading ? (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Skeleton width={accountCardWidth} height={120} radius={radius.lg} />
            <Skeleton width={accountCardWidth * 0.5} height={120} radius={radius.lg} />
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={accountCardWidth + 12}
            decelerationRate="fast"
            contentContainerStyle={{ gap: 12, paddingHorizontal: gutter }}
            style={{ marginHorizontal: -gutter }}
            accessibilityLabel="Mis cuentas"
          >
            {accounts.data?.map((a) => (
              <AccountCard key={a.id} account={a} width={accountCardWidth} onPress={() => router.push({ pathname: '/accounts/[id]', params: { id: a.id } })} />
            ))}
            <OpenAccountCard width={accountCardWidth * 0.6} onPress={() => comingSoon('Abrir cuenta')} />
          </ScrollView>
        )}
      </View>

      <View style={[styles.block, styles.actions]}>
        <QuickAction icon="send" label="Enviar" onPress={() => router.push('/transfer')} />
        <QuickAction icon="pay" label="Pagar" onPress={() => comingSoon('Pagar servicios')} />
        <QuickAction icon="phone" label="Recargar" onPress={() => comingSoon('Recargas')} />
        <QuickAction icon="more" label="Más" onPress={() => router.push('/(tabs)/products')} />
      </View>

      {cards.data && cards.data.length > 0 ? (
        <View style={styles.block}>
          <SectionHeader title="Tarjetas de crédito" />
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e: NativeSyntheticEvent<NativeScrollEvent>) =>
              setCardIndex(Math.round(e.nativeEvent.contentOffset.x / contentWidth))
            }
          >
            {cards.data.map((c) => (
              <CreditCard key={c.id} card={c} width={contentWidth} />
            ))}
          </ScrollView>
          <Dots count={cards.data.length} index={cardIndex} />
          <CardMovements card={cards.data[cardIndex] ?? cards.data[0]} />
        </View>
      ) : cards.isLoading ? (
        <View style={styles.block}>
          <Skeleton height={contentWidth * 0.62} radius={20} />
        </View>
      ) : null}
    </Screen>
  );
}

/** Movements of the card being shown: "the card leads", the list follows it. */
function CardMovements({ card }: { card: Card | undefined }) {
  const t = useTheme();
  const { account } = useAccountForCard(card);
  const recent = useRecentTransactions(card?.accountId, 4);
  if (!card) return null;
  return (
    <View style={[styles.attached, { backgroundColor: t.surface, borderColor: t.border }]} testID="card-movements">
      <View style={[styles.notch, { backgroundColor: t.surface, borderColor: t.border }]} />
      <SectionHeader
        title={`Movimientos •••• ${card.last4}`}
        action="Ver todos"
        onAction={() => router.push({ pathname: '/accounts/[id]', params: { id: card.accountId, cardId: card.id } })}
      />
      {recent.isLoading ? (
        <TransactionListSkeleton rows={3} />
      ) : recent.isError ? (
        <ErrorState error={recent.error} onRetry={() => void recent.refetch()} />
      ) : (
        recent.data?.items.map((tx) => (
          <TransactionRow
            key={tx.id}
            transaction={tx}
            accountId={card.accountId}
            currency={account?.currency ?? 'DOP'}
            onPress={() => router.push({ pathname: '/transactions/[id]', params: { id: tx.id, accountId: card.accountId } })}
          />
        ))
      )}
    </View>
  );
}

function useAccountForCard(card: Card | undefined) {
  const accounts = useAccounts();
  return { account: accounts.data?.find((a) => a.id === card?.accountId) };
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 2 },
  hero: { padding: 16, gap: 4 },
  usd: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  divider: { height: 1, marginVertical: 12 },
  block: { marginTop: 24 },
  actions: { flexDirection: 'row', justifyContent: 'space-between' },
  attached: { marginTop: 14, borderWidth: 1, borderRadius: radius.lg, padding: 14, paddingTop: 16 },
  notch: { position: 'absolute', top: -8, left: 32, width: 16, height: 16, borderLeftWidth: 1, borderTopWidth: 1, transform: [{ rotate: '45deg' }] },
});
