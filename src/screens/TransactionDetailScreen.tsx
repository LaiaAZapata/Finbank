import { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { AppText, Button, Icon, Skeleton, Surface } from '@/components/atoms';
import { InfoRow, ScreenHeader } from '@/components/molecules';
import { ErrorState, Screen } from '@/components/organisms';
import { channelLabel, describeParty, directionFor, formatDateTime, formatMoney, receiptHtml, type Transaction } from '@/domain';
import { useAccounts, useBeneficiaries, useTransaction } from '@/state';
import { radius, useTheme } from '@/theme';

export function TransactionDetailScreen({ id, accountId }: { id: string; accountId?: string }) {
  const t = useTheme();
  const tx = useTransaction(id);
  const accounts = useAccounts();
  const beneficiaries = useBeneficiaries();
  const [downloading, setDownloading] = useState(false);

  if (tx.isError) {
    return (
      <Screen>
        <ScreenHeader title="Comprobante" />
        <ErrorState error={tx.error} onRetry={() => void tx.refetch()} />
      </Screen>
    );
  }

  const data = tx.data;
  const ctx = { accounts: accounts.data ?? [], beneficiaries: beneficiaries.data ?? [], counterparty: data?.counterparty };
  const viewAccount = accountId ?? (data && ctx.accounts.some((a) => a.id === data.fromAccountId) ? data.fromAccountId : data?.toAccountId) ?? '';
  const currency = ctx.accounts.find((a) => a.id === viewAccount)?.currency ?? 'DOP';
  const isIn = data ? directionFor(data, viewAccount) === 'in' : false;
  const from = data ? describeParty(data.fromAccountId, ctx) : undefined;
  const to = data ? describeParty(data.toAccountId, ctx) : undefined;

  const download = async (d: Transaction) => {
    if (!from || !to) return;
    setDownloading(true);
    try {
      const html = receiptHtml(d, from, to, currency);
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
      } else {
        const { uri } = await Print.printToFileAsync({ html });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Comprobante FinBank', UTI: 'com.adobe.pdf' });
        } else {
          Alert.alert('Recibo listo', 'Guardamos el PDF del comprobante en tu dispositivo.');
        }
      }
    } catch {
      Alert.alert('No pudimos generar el recibo', 'Inténtalo de nuevo en un momento.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Screen hero testID="detail-screen">
      <ScreenHeader title="Comprobante" />
      <Surface style={styles.ticket}>
        <View style={styles.bar}>
          <View style={[styles.seg, { backgroundColor: '#FF6A13' }]} />
          <View style={[styles.seg, { backgroundColor: '#E6195C' }]} />
          <View style={[styles.seg, { backgroundColor: '#37C3C8' }]} />
        </View>
        {!data ? (
          <View style={{ gap: 12, padding: 20 }} accessibilityLabel="Cargando comprobante">
            <Skeleton width={56} height={56} radius={28} style={{ alignSelf: 'center' }} />
            <Skeleton width="60%" height={34} style={{ alignSelf: 'center' }} />
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} height={16} />
            ))}
          </View>
        ) : (
          <View style={styles.body}>
            <View style={[styles.badge, { backgroundColor: isIn ? t.successSoft : t.surfaceAlt }]}>
              <Icon name={isIn ? 'in' : 'out'} size={26} color={isIn ? t.income : t.text} strokeWidth={2.4} />
            </View>
            <AppText variant="label" tone="muted" align="center">
              {data.counterparty || data.description}
            </AppText>
            <AppText variant="display" align="center" tone={isIn ? 'income' : 'default'} testID="detail-amount">
              {formatMoney(isIn ? data.amount : -data.amount, currency, { sign: true })}
            </AppText>
            <View style={[styles.status, { backgroundColor: t.successSoft }]}>
              <Icon name="check" size={14} color={t.success} strokeWidth={3} />
              <AppText variant="caption" tone="income">
                Completada
              </AppText>
            </View>
            <View style={[styles.perforation, { borderColor: t.border }]} />
            <InfoRow label="Fecha" value={formatDateTime(data.date)} />
            <InfoRow label="Tipo" value={`${data.type === 'depósito' ? 'Depósito' : 'Retiro'} · ${channelLabel(data)}`} />
            <InfoRow label="Concepto" value={data.description} />
            <InfoRow label="Desde" value={from ? `${from.name}${from.detail ? `\n${from.detail}` : ''}` : ''} />
            <InfoRow label="Para" value={to ? `${to.name}${to.detail ? `\n${to.detail}` : ''}` : ''} />
            <InfoRow label="Referencia" value={data.reference ?? data.id} />
          </View>
        )}
      </Surface>
      {data ? (
        <View style={styles.actions}>
          <Button label="Descargar recibo" icon="download" loading={downloading} onPress={() => void download(data)} fullWidth testID="download-receipt" />
          <Pressable
            accessibilityRole="link"
            onPress={() => Alert.alert('Reportar un problema', 'Te contactaremos en menos de 24 horas sobre este movimiento. (Simulado)')}
            style={styles.report}
            hitSlop={8}
          >
            <AppText variant="label" tone="primary" align="center">
              ¿Algo no cuadra? Repórtalo
            </AppText>
          </Pressable>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  ticket: { overflow: 'hidden', marginTop: 8 },
  bar: { flexDirection: 'row', height: 6 },
  seg: { flex: 1 },
  body: { padding: 20, gap: 4, alignItems: 'stretch' },
  badge: { alignSelf: 'center', width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  status: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, marginTop: 4 },
  perforation: { borderTopWidth: 2, borderStyle: 'dashed', marginVertical: 14 },
  actions: { marginTop: 18, gap: 6 },
  report: { paddingVertical: 12 },
});
