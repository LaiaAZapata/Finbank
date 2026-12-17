import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppText, Button, Illustration, Skeleton } from '@/components/atoms';
import { Screen } from '@/components/organisms';
import { formatMoney } from '@/domain';
import { useResponsive } from '@/hooks/useResponsive';
import { useAccounts, useTransaction } from '@/state';

export interface TransferResultProps {
  status: 'success' | 'error';
  id?: string;
  kind?: string;
  message?: string;
}

export function TransferResultScreen({ status, id, kind, message }: TransferResultProps) {
  const { compact } = useResponsive();
  const tx = useTransaction(status === 'success' ? id : undefined);
  const accounts = useAccounts();
  const currency = accounts.data?.find((a) => a.id === tx.data?.fromAccountId)?.currency ?? 'DOP';
  const ok = status === 'success';
  const offline = kind === 'network' || kind === 'timeout';

  return (
    <Screen
      hero
      edges={['top', 'bottom']}
      testID={ok ? 'transfer-success' : 'transfer-error'}
      footer={
        <View style={{ gap: 10 }}>
          {ok ? (
            <>
              <Button label="Ver comprobante" icon="receipt" onPress={() => id && router.replace({ pathname: '/transactions/[id]', params: { id } })} fullWidth />
              <Button label="Volver al inicio" variant="ghost" onPress={() => router.dismissTo('/')} fullWidth />
            </>
          ) : (
            <>
              <Button label="Intentar de nuevo" icon="refresh" onPress={() => router.replace('/transfer')} fullWidth testID="retry-transfer" />
              <Button label="Volver al inicio" variant="ghost" onPress={() => router.dismissTo('/')} fullWidth />
            </>
          )}
        </View>
      }
    >
      <View style={styles.center} accessibilityLiveRegion="assertive">
        <Illustration name={ok ? 'sent' : offline ? 'offline' : 'error'} width={compact ? 200 : 280} />
        <AppText variant="h1" align="center" accessibilityRole="header">
          {ok ? '¡Listo, dinero enviado!' : offline ? 'No pudimos conectar' : 'No se pudo enviar'}
        </AppText>
        {ok ? (
          tx.data ? (
            <>
              <AppText variant="display" align="center">
                {formatMoney(tx.data.amount, currency)}
              </AppText>
              <AppText tone="muted" align="center">
                a {tx.data.counterparty || 'tu cuenta'} · Ref. {tx.data.reference}
              </AppText>
            </>
          ) : (
            <Skeleton width={180} height={36} />
          )
        ) : (
          <AppText tone="muted" align="center" style={{ maxWidth: 320 }} testID="transfer-error-message">
            {offline ? 'Revisa tu internet. No se movió dinero de tu cuenta.' : `${message ?? 'Algo salió mal.'} No se movió dinero de tu cuenta.`}
          </AppText>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: 12, paddingTop: 40 },
});
