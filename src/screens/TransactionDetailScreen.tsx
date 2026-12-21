import { useRef, useState, type ComponentRef } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { AppText, Button, Icon, Skeleton, Surface } from '@/components/atoms';
import { InfoRow, ScreenHeader } from '@/components/molecules';
import { ErrorState, ReceiptSheet, Screen } from '@/components/organisms';
import { RECEIPT_WEB_FONTS, channelLabel, describeParty, directionFor, formatDateTime, formatMoney, receiptSvg, type ReceiptFonts } from '@/domain';
import { RECEIPT_ACTION_LABEL, saveReceiptImage } from '@/services/receiptImage';
import { useAccounts, useBeneficiaries, useTransaction } from '@/state';
import { radius, useTheme } from '@/theme';

/** The preview uses the app's loaded fonts (react-native-svg); the web download falls back to system fonts. */
const APP_FONTS: ReceiptFonts = { regular: 'Poppins_400Regular', bold: 'Poppins_700Bold' };

export function TransactionDetailScreen({ id, accountId }: { id: string; accountId?: string }) {
  const t = useTheme();
  const tx = useTransaction(id);
  const accounts = useAccounts();
  const beneficiaries = useBeneficiaries();
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const previewRef = useRef<ComponentRef<typeof View>>(null);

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

  const receipt = (fonts: ReceiptFonts) => (data && from && to ? receiptSvg(data, from, to, currency, { incoming: isIn, fonts }) : '');

  const save = async () => {
    if (!data) return;
    setSaving(true);
    try {
      await saveReceiptImage({ viewRef: previewRef, svg: receipt(RECEIPT_WEB_FONTS), fileName: `comprobante-${data.reference ?? data.id}` });
    } catch {
      Alert.alert('No pudimos guardar el comprobante', 'Inténtalo de nuevo en un momento.');
    } finally {
      setSaving(false);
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
          <Button label="Descargar recibo" icon="download" onPress={() => setReceiptOpen(true)} fullWidth testID="download-receipt" />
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
      {data ? (
        <ReceiptSheet
          ref={previewRef}
          visible={receiptOpen}
          onClose={() => setReceiptOpen(false)}
          svg={receipt(APP_FONTS)}
          actionLabel={RECEIPT_ACTION_LABEL}
          saving={saving}
          onSave={() => void save()}
        />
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
