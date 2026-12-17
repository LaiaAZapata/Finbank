import type { Currency } from './entities';

const SYMBOL: Record<Currency, string> = { DOP: 'RD$', USD: 'US$' };

export function currencySymbol(currency: Currency): string {
  return SYMBOL[currency];
}

/** Formats with thousands separators and two decimals: 12500.5 → "RD$12,500.50". */
export function formatMoney(amount: number, currency: Currency, opts: { sign?: boolean } = {}): string {
  const abs = Math.abs(amount);
  const [int = '0', dec = '00'] = abs.toFixed(2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sign = amount < 0 ? '-' : opts.sign && amount > 0 ? '+' : '';
  return `${sign}${SYMBOL[currency]}${grouped}.${dec}`;
}

/** Parses user input like "1,250.5" into a number; returns null when invalid. */
export function parseAmount(input: string): number | null {
  const clean = input.replace(/,/g, '').trim();
  if (!/^\d+(\.\d{0,2})?$/.test(clean)) return null;
  const value = Number(clean);
  return Number.isFinite(value) ? value : null;
}

export function maskAccountNumber(number: string | undefined): string {
  if (!number) return '';
  return `•••• ${number.slice(-4)}`;
}
