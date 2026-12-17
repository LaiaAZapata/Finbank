import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppText, Skeleton } from '@/components/atoms';
import { AccountCard, CreditCard, SectionHeader } from '@/components/molecules';
import { ErrorState, Screen } from '@/components/organisms';
import { useResponsive } from '@/hooks/useResponsive';
import { useAccounts, useCards } from '@/state';

/** Every product of the profile: accounts (grid on wide screens) and credit cards. */
export function ProductsScreen() {
  const { width, gutter, maxWidth, columns } = useResponsive();
  const accounts = useAccounts();
  const cards = useCards();
  const contentWidth = Math.min(width, maxWidth) - gutter * 2;
  const cols = Math.max(1, columns);
  const cardW = (contentWidth - (cols - 1) * 12) / cols;

  return (
    <Screen hero testID="products-screen">
      <AppText variant="h1" accessibilityRole="header" style={styles.title}>
        Productos
      </AppText>
      <SectionHeader title="Cuentas" />
      {accounts.isError ? (
        <ErrorState error={accounts.error} onRetry={() => void accounts.refetch()} />
      ) : (
        <View style={styles.grid}>
          {accounts.isLoading
            ? [0, 1].map((i) => <Skeleton key={i} width={cardW} height={118} radius={20} />)
            : accounts.data?.map((a) => (
                <AccountCard key={a.id} account={a} width={cardW} onPress={() => router.push({ pathname: '/accounts/[id]', params: { id: a.id } })} />
              ))}
        </View>
      )}
      <View style={{ marginTop: 24 }}>
        <SectionHeader title="Tarjetas de crédito" />
        <View style={styles.grid}>
          {cards.data?.map((c) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityLabel={`Ver movimientos de la tarjeta terminada en ${c.last4}`}
              onPress={() => router.push({ pathname: '/accounts/[id]', params: { id: c.accountId, cardId: c.id } })}
            >
              <CreditCard card={c} width={Math.min(cardW, 380)} />
            </Pressable>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { paddingTop: 12, paddingBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
