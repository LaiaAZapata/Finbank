import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppText, Button, Icon, Money, Skeleton, TextField } from '@/components/atoms';
import { ScreenHeader } from '@/components/molecules';
import { BottomSheet, ErrorState, Screen } from '@/components/organisms';
import {
  MAX_DESCRIPTION,
  TRANSFER_ERROR_MESSAGES,
  formatMoney,
  hasErrors,
  maskAccountNumber,
  parseAmount,
  validateTransfer,
  type Account,
  type FieldErrors,
  type TransferDestination,
} from '@/domain';
import { toAppError } from '@/data/errors';
import { confirmWithBiometrics } from '@/hooks/useBiometricConfirm';
import { useAccounts, useBeneficiaries, useTransfer, useTransferDraft } from '@/state';
import { radius, useTheme } from '@/theme';

type DestTab = 'own' | 'others';

export function TransferScreen({ initialFrom }: { initialFrom?: string }) {
  const t = useTheme();
  const accounts = useAccounts();
  const beneficiaries = useBeneficiaries();
  const draft = useTransferDraft();
  const transfer = useTransfer();
  const [tab, setTab] = useState<DestTab>('others');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [confirming, setConfirming] = useState(false);

  // No default account: origin is only preset when the user came from a specific account's "Transferir".
  useEffect(() => {
    if (initialFrom) draft.set({ fromAccountId: initialFrom });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFrom]);

  const origin = accounts.data?.find((a) => a.id === draft.fromAccountId);
  const destinations = useMemo<TransferDestination[]>(() => {
    const own = (accounts.data ?? []).map((a) => ({ accountId: a.id, currency: a.currency, name: a.alias ?? `Cuenta de ${a.type}`, number: a.number, own: true }));
    const others = (beneficiaries.data ?? []).map((b) => ({ accountId: b.accountId, currency: b.currency, name: b.name, number: b.number, own: false, bank: b.bank }));
    return [...own, ...others];
  }, [accounts.data, beneficiaries.data]);
  const destination = destinations.find((d) => d.accountId === draft.toAccountId);
  const amount = parseAmount(draft.amountText);

  const validate = () => {
    const next = validateTransfer({ origin, destination, amount, description: draft.description }, { enforceLimit: false });
    setErrors(next);
    return !hasErrors(next);
  };

  const submit = async () => {
    if (!origin || !destination || amount == null) return;
    const ok = await confirmWithBiometrics('Confirma tu transferencia');
    if (!ok) return;
    transfer.mutate(
      { fromAccountId: origin.id, toAccountId: destination.accountId, amount, description: draft.description.trim() },
      {
        onSuccess: (tx) => {
          setConfirming(false);
          draft.reset();
          router.replace({ pathname: '/transfer/result', params: { status: 'success', id: tx.id } });
        },
        onError: (error) => {
          setConfirming(false);
          const e = toAppError(error);
          router.replace({ pathname: '/transfer/result', params: { status: 'error', kind: e.kind, message: e.message } });
        },
      },
    );
  };

  if (accounts.isError) {
    return (
      <Screen>
        <ScreenHeader title="Enviar dinero" />
        <ErrorState error={accounts.error} onRetry={() => void accounts.refetch()} />
      </Screen>
    );
  }

  const list = destinations.filter((d) => (tab === 'own' ? d.own : !d.own));

  return (
    <Screen
      hero
      testID="transfer-screen"
      contentStyle={{ paddingBottom: 24 }}
      footer={<Button label="Continuar" onPress={() => validate() && setConfirming(true)} fullWidth testID="transfer-continue" />}
    >
      <ScreenHeader title="Enviar dinero" />

      <Field label="Desde" error={errors.origin && TRANSFER_ERROR_MESSAGES[errors.origin]}>
        {accounts.isLoading ? (
          <Skeleton height={64} radius={radius.md} />
        ) : (
          <View style={{ gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel="Cuenta de origen">
            {accounts.data?.map((a) => (
              <AccountOption key={a.id} account={a} selected={a.id === draft.fromAccountId} onPress={() => { draft.set({ fromAccountId: a.id }); setErrors((e) => ({ ...e, origin: undefined, amount: undefined })); }} />
            ))}
          </View>
        )}
      </Field>

      <Field label="Para" error={errors.destination && TRANSFER_ERROR_MESSAGES[errors.destination]}>
        <View style={[styles.segment, { backgroundColor: t.surfaceAlt }]} accessibilityRole="tablist">
          {(['others', 'own'] as DestTab[]).map((k) => (
            <Pressable
              key={k}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === k }}
              onPress={() => setTab(k)}
              style={[styles.segBtn, tab === k && { backgroundColor: t.surface }]}
            >
              <AppText variant="label" tone={tab === k ? 'default' : 'muted'}>
                {k === 'own' ? 'Mis cuentas' : 'Terceros'}
              </AppText>
            </Pressable>
          ))}
        </View>
        <View style={{ gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel="Destino">
          {list.map((d) => {
            const disabled = d.accountId === draft.fromAccountId;
            return (
              <Option
                key={d.accountId}
                icon={d.own ? 'bank' : 'user'}
                title={d.name}
                subtitle={`${d.own ? 'Propia' : (d.bank ?? '')} · ${d.currency} ${maskAccountNumber(d.number)}`}
                selected={d.accountId === draft.toAccountId}
                disabled={disabled}
                onPress={() => { draft.set({ toAccountId: d.accountId }); setErrors((e) => ({ ...e, destination: undefined })); }}
              />
            );
          })}
        </View>
      </Field>

      <Field label="Monto" error={errors.amount && TRANSFER_ERROR_MESSAGES[errors.amount]}>
        <TextField
          prefix={origin?.currency === 'USD' ? 'US$' : 'RD$'}
          placeholder="0.00"
          value={draft.amountText}
          onChangeText={(v) => { draft.set({ amountText: v.replace(/[^0-9.]/g, '') }); setErrors((e) => ({ ...e, amount: undefined })); }}
          keyboardType="decimal-pad"
          accessibilityLabel="Monto a enviar"
          style={styles.amountInput}
          testID="amount-input"
        />
        {origin ? (
          <View style={styles.available}>
            <AppText variant="caption" tone="subtle">
              Disponible
            </AppText>
            <Money variant="caption" amount={origin.balance} currency={origin.currency} />
          </View>
        ) : null}
      </Field>

      <Field label="Concepto (opcional)" error={errors.description && TRANSFER_ERROR_MESSAGES[errors.description]}>
        <TextField
          placeholder="Ej. Almuerzo del viernes"
          value={draft.description}
          onChangeText={(v) => draft.set({ description: v })}
          maxLength={MAX_DESCRIPTION}
          hint={`${draft.description.length}/${MAX_DESCRIPTION}`}
          accessibilityLabel="Concepto"
          testID="description-input"
        />
      </Field>

      <BottomSheet
        visible={confirming}
        onClose={() => !transfer.isPending && setConfirming(false)}
        title="Confirma tu envío"
        accent
        testID="confirm-sheet"
        footer={
          <>
            <Button label="Confirmar con Face ID" icon="faceid" loading={transfer.isPending} onPress={() => void submit()} fullWidth testID="confirm-transfer" />
            <Button label="Editar" variant="ghost" onPress={() => setConfirming(false)} disabled={transfer.isPending} fullWidth />
          </>
        }
      >
        {origin && destination && amount != null ? (
          <View style={{ gap: 14 }}>
            <AppText variant="display" align="center">
              {formatMoney(amount, origin.currency)}
            </AppText>
            <View style={[styles.route, { backgroundColor: t.surfaceAlt }]}>
              <View style={{ flex: 1 }}>
                <AppText variant="caption" tone="subtle">
                  Desde
                </AppText>
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {origin.alias ?? origin.type}
                </AppText>
                <AppText variant="caption" tone="muted">
                  {maskAccountNumber(origin.number)}
                </AppText>
              </View>
              <Icon name="chevron" size={20} color={t.textSubtle} />
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <AppText variant="caption" tone="subtle">
                  Para
                </AppText>
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {destination.name}
                </AppText>
                <AppText variant="caption" tone="muted">
                  {maskAccountNumber(destination.number)}
                </AppText>
              </View>
            </View>
            <Row label="Concepto" value={draft.description.trim() || 'Transferencia'} />
            <Row label="Comisión" value="Gratis" valueTone="income" />
            <View style={[styles.note, { backgroundColor: t.primarySoft }]}>
              <Icon name="shield" size={18} color={t.primary} />
              <AppText variant="caption" tone="muted" style={{ flex: 1 }}>
                Tu FinToken firma esta operación en este teléfono. Nunca compartas tus códigos.
              </AppText>
            </View>
          </View>
        ) : null}
      </BottomSheet>
    </Screen>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <AppText variant="h3" accessibilityRole="header">
        {label}
      </AppText>
      {children}
      {error ? (
        <AppText variant="caption" tone="danger" accessibilityLiveRegion="assertive">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

function Row({ label, value, valueTone }: { label: string; value: string; valueTone?: 'income' }) {
  return (
    <View style={styles.row}>
      <AppText variant="body" tone="muted">
        {label}
      </AppText>
      <AppText variant="bodyStrong" tone={valueTone ?? 'default'}>
        {value}
      </AppText>
    </View>
  );
}

function AccountOption({ account, selected, onPress }: { account: Account; selected: boolean; onPress: () => void }) {
  return (
    <Option
      icon={account.type === 'corriente' ? 'card' : 'bank'}
      title={account.alias ?? `Cuenta de ${account.type}`}
      subtitle={`${account.currency} ${maskAccountNumber(account.number)} · ${formatMoney(account.balance, account.currency)}`}
      selected={selected}
      onPress={onPress}
    />
  );
}

function Option({ icon, title, subtitle, selected, disabled, onPress }: { icon: 'bank' | 'card' | 'user'; title: string; subtitle: string; selected: boolean; disabled?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected, disabled: !!disabled }}
      accessibilityLabel={`${title}, ${subtitle}${disabled ? ', es la cuenta de origen' : ''}`}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        { backgroundColor: t.surface, borderColor: selected ? t.primary : t.border },
        disabled && { opacity: 0.45 },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={[styles.optIcon, { backgroundColor: t.primarySoft }]}>
        <Icon name={icon} size={20} color={t.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="caption" tone="subtle" numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      <View style={[styles.radio, { borderColor: selected ? t.primary : t.border }]}>{selected ? <View style={[styles.radioDot, { backgroundColor: t.primary }]} /> : null}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { gap: 10, marginTop: 20 },
  segment: { flexDirection: 'row', borderRadius: radius.pill, padding: 4 },
  segBtn: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.pill, minHeight: 40, justifyContent: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderRadius: radius.md, padding: 12, minHeight: 64 },
  optIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  amountInput: { fontSize: 24, fontFamily: 'Poppins_700Bold' },
  available: { flexDirection: 'row', gap: 6 },
  route: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: radius.md },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  note: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.md, alignItems: 'center' },
});
