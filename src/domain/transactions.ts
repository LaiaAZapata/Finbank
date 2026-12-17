import type { Page, Transaction, TransactionChannel } from './entities';
import { toISODate } from './dates';

export type Direction = 'in' | 'out';

/** Direction of a movement from the point of view of one account. */
export function directionFor(tx: Transaction, accountId: string): Direction {
  return tx.toAccountId === accountId ? 'in' : 'out';
}

/** Signed amount from the point of view of one account (income positive). */
export function signedAmount(tx: Transaction, accountId: string): number {
  return directionFor(tx, accountId) === 'in' ? tx.amount : -tx.amount;
}

export function involvesAccount(tx: Transaction, accountId: string): boolean {
  return tx.fromAccountId === accountId || tx.toAccountId === accountId;
}

const CHANNEL_LABEL: Record<TransactionChannel, string> = {
  compra: 'Compra con tarjeta',
  debito_automatico: 'Débito automático',
  devolucion: 'Devolución',
  abono: 'Abono',
  transferencia: 'Transferencia',
  retiro_cajero: 'Retiro en cajero',
};

/** Row subtitle. Falls back to the spec's type when no channel is known. */
export function channelLabel(tx: Transaction): string {
  if (tx.channel) return CHANNEL_LABEL[tx.channel];
  return tx.type === 'depósito' ? 'Depósito' : 'Retiro';
}

export type DirectionFilter = 'all' | 'in' | 'out';
export type DatePreset = 'all' | 'today' | '7d' | 'month' | 'range';

export interface TransactionFilters {
  /** Free text over description and counterparty. */
  query?: string;
  /** Ingresos / Gastos relative to the account being viewed. */
  direction?: DirectionFilter;
  /** The spec's transaction type. Combined with direction using AND. */
  type?: Transaction['type'];
  /** Inclusive, local "YYYY-MM-DD". */
  dateFrom?: string;
  dateTo?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface TransactionQuery extends TransactionFilters {
  accountId: string;
  page?: number;
  pageSize?: number;
}

export const DEFAULT_PAGE_SIZE = 20;

function normalize(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function matchesFilters(tx: Transaction, accountId: string, f: TransactionFilters): boolean {
  if (!involvesAccount(tx, accountId)) return false;
  if (f.direction && f.direction !== 'all' && directionFor(tx, accountId) !== f.direction) return false;
  if (f.type && tx.type !== f.type) return false;
  const day = toISODate(new Date(tx.date));
  if (f.dateFrom && day < f.dateFrom) return false;
  if (f.dateTo && day > f.dateTo) return false;
  if (f.minAmount != null && tx.amount < f.minAmount) return false;
  if (f.maxAmount != null && tx.amount > f.maxAmount) return false;
  const q = f.query?.trim();
  if (q) {
    const haystack = normalize(`${tx.description} ${tx.counterparty ?? ''} ${tx.reference ?? ''}`);
    if (!haystack.includes(normalize(q))) return false;
  }
  return true;
}

/**
 * Pure search + pagination, shared by the mock server and the in-app local repository
 * so both data sources behave identically. Results are newest first.
 */
export function queryTransactions(all: readonly Transaction[], q: TransactionQuery): Page<Transaction> {
  const page = Math.max(1, q.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, q.pageSize ?? DEFAULT_PAGE_SIZE));
  const filtered = all
    .filter((tx) => matchesFilters(tx, q.accountId, q))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);
  return { items, page, pageSize, total: filtered.length, hasMore: start + items.length < filtered.length };
}

/** Converts a date preset to an inclusive range. */
export function presetRange(preset: DatePreset, now: Date = new Date()): { dateFrom?: string; dateTo?: string } {
  const today = toISODate(now);
  switch (preset) {
    case 'today':
      return { dateFrom: today, dateTo: today };
    case '7d': {
      const from = new Date(now);
      from.setDate(from.getDate() - 6);
      return { dateFrom: toISODate(from), dateTo: today };
    }
    case 'month':
      return { dateFrom: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)), dateTo: today };
    default:
      return {};
  }
}

export function activeFilterCount(f: TransactionFilters): number {
  let n = 0;
  if (f.direction && f.direction !== 'all') n++;
  if (f.type) n++;
  if (f.dateFrom || f.dateTo) n++;
  if (f.minAmount != null || f.maxAmount != null) n++;
  return n;
}

export interface MonthlyTotals {
  /** 0-11 */
  month: number;
  year: number;
  income: number;
  expense: number;
}

/** Income/expense per calendar month for the last `months` months (oldest first). */
export function monthlyTotals(
  all: readonly Transaction[],
  accountIds: readonly string[],
  months = 6,
  now: Date = new Date(),
): MonthlyTotals[] {
  const own = new Set(accountIds);
  const buckets: MonthlyTotals[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ month: d.getMonth(), year: d.getFullYear(), income: 0, expense: 0 });
  }
  for (const tx of all) {
    const d = new Date(tx.date);
    const bucket = buckets.find((b) => b.month === d.getMonth() && b.year === d.getFullYear());
    if (!bucket) continue;
    const fromOwn = own.has(tx.fromAccountId);
    const toOwn = own.has(tx.toAccountId);
    if (fromOwn && toOwn) continue; // moving money between own accounts is neither
    if (toOwn) bucket.income += tx.amount;
    else if (fromOwn) bucket.expense += tx.amount;
  }
  return buckets;
}

/** Every movement touching any of the given accounts, newest first. */
export function transactionsForAccounts(all: readonly Transaction[], accountIds: readonly string[]): Transaction[] {
  const ids = new Set(accountIds);
  return all
    .filter((tx) => ids.has(tx.fromAccountId) || ids.has(tx.toAccountId))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
