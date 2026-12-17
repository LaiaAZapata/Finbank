import { formatMoney, type Currency } from '@/domain';
import { usePreferencesStore } from '@/state/preferencesStore';
import { AppText, type AppTextProps } from './AppText';

export interface MoneyProps extends Omit<AppTextProps, 'children'> {
  amount: number;
  currency: Currency;
  sign?: boolean;
  /** Respect the "ocultar saldos" preference. */
  hideable?: boolean;
}

export function Money({ amount, currency, sign, hideable, ...text }: MoneyProps) {
  const hidden = usePreferencesStore((s) => s.hideBalances) && hideable;
  const value = formatMoney(amount, currency, { sign });
  return (
    <AppText accessibilityLabel={hidden ? 'Saldo oculto' : value} {...text}>
      {hidden ? `${value.startsWith('US') ? 'US$' : 'RD$'}••••••` : value}
    </AppText>
  );
}
