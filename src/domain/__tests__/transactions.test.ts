import type { Transaction } from '../entities';
import {
  activeFilterCount,
  channelLabel,
  directionFor,
  monthlyTotals,
  presetRange,
  queryTransactions,
  signedAmount,
  transactionsForAccounts,
} from '../transactions';

const tx = (over: Partial<Transaction>): Transaction => ({
  id: 'tx',
  amount: 100,
  date: new Date(2026, 11, 10, 12).toISOString(),
  type: 'retiro',
  fromAccountId: 'acc-1',
  toAccountId: 'ext-shop',
  description: 'Compra',
  ...over,
});

const data: Transaction[] = [
  tx({ id: 'a', amount: 500, description: 'Supermercado Nacional', counterparty: 'Nacional', date: new Date(2026, 11, 15, 9).toISOString(), channel: 'compra' }),
  tx({ id: 'b', amount: 48500, type: 'depósito', fromAccountId: 'ext-job', toAccountId: 'acc-1', description: 'Nómina', date: new Date(2026, 11, 15, 8).toISOString(), channel: 'abono' }),
  tx({ id: 'c', amount: 2000, description: 'Pago tarjeta', toAccountId: 'acc-2', date: new Date(2026, 10, 20).toISOString() }),
  tx({ id: 'd', amount: 75, description: 'Café', date: new Date(2026, 9, 1).toISOString() }),
  tx({ id: 'e', amount: 999, fromAccountId: 'acc-9', description: 'Otra cuenta' }),
];

describe('direction helpers', () => {
  it('computes direction and signed amount from the account point of view', () => {
    const transfer = data[2]!;
    expect(directionFor(transfer, 'acc-1')).toBe('out');
    expect(directionFor(transfer, 'acc-2')).toBe('in');
    expect(signedAmount(transfer, 'acc-1')).toBe(-2000);
    expect(signedAmount(transfer, 'acc-2')).toBe(2000);
  });
  it('labels the channel, falling back to the spec type', () => {
    expect(channelLabel(data[0]!)).toBe('Compra con tarjeta');
    expect(channelLabel(tx({ type: 'depósito' }))).toBe('Depósito');
  });
});

describe('queryTransactions', () => {
  it('returns only the account movements, newest first', () => {
    const page = queryTransactions(data, { accountId: 'acc-1' });
    expect(page.items.map((t) => t.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(page.total).toBe(4);
    expect(page.hasMore).toBe(false);
  });
  it('searches description and counterparty ignoring accents and case', () => {
    expect(queryTransactions(data, { accountId: 'acc-1', query: 'nomina' }).items.map((t) => t.id)).toEqual(['b']);
    expect(queryTransactions(data, { accountId: 'acc-1', query: 'NACIONAL' }).items.map((t) => t.id)).toEqual(['a']);
  });
  it('filters by direction, type, amount range and dates', () => {
    expect(queryTransactions(data, { accountId: 'acc-1', direction: 'in' }).items.map((t) => t.id)).toEqual(['b']);
    expect(queryTransactions(data, { accountId: 'acc-1', type: 'retiro' }).total).toBe(3);
    expect(queryTransactions(data, { accountId: 'acc-1', minAmount: 100, maxAmount: 2000 }).items.map((t) => t.id)).toEqual(['a', 'c']);
    expect(queryTransactions(data, { accountId: 'acc-1', dateFrom: '2026-11-01', dateTo: '2026-11-30' }).items.map((t) => t.id)).toEqual(['c']);
  });
  it('paginates', () => {
    const p1 = queryTransactions(data, { accountId: 'acc-1', page: 1, pageSize: 3 });
    const p2 = queryTransactions(data, { accountId: 'acc-1', page: 2, pageSize: 3 });
    expect(p1.items).toHaveLength(3);
    expect(p1.hasMore).toBe(true);
    expect(p2.items.map((t) => t.id)).toEqual(['d']);
    expect(p2.hasMore).toBe(false);
  });
  it('clamps invalid page values', () => {
    const page = queryTransactions(data, { accountId: 'acc-1', page: -3, pageSize: 1000 });
    expect(page.page).toBe(1);
    expect(page.pageSize).toBe(100);
  });
});

describe('presetRange', () => {
  const now = new Date(2026, 11, 17, 15);
  it.each([
    ['today', { dateFrom: '2026-12-17', dateTo: '2026-12-17' }],
    ['7d', { dateFrom: '2026-12-11', dateTo: '2026-12-17' }],
    ['month', { dateFrom: '2026-12-01', dateTo: '2026-12-17' }],
    ['all', {}],
  ] as const)('%s', (preset, expected) => expect(presetRange(preset, now)).toEqual(expected));
});

describe('activeFilterCount', () => {
  it('counts each kind of filter once', () => {
    expect(activeFilterCount({})).toBe(0);
    expect(activeFilterCount({ direction: 'all', query: 'x' })).toBe(0);
    expect(activeFilterCount({ direction: 'in', dateFrom: 'a', dateTo: 'b', minAmount: 1, maxAmount: 2 })).toBe(3);
  });
});

describe('monthlyTotals', () => {
  it('sums income and expense per month and ignores moves between own accounts', () => {
    const totals = monthlyTotals(data, ['acc-1', 'acc-2'], 3, new Date(2026, 11, 17));
    expect(totals.map((m) => m.month)).toEqual([9, 10, 11]);
    expect(totals[2]).toMatchObject({ income: 48500, expense: 500 + 100 * 0 });
    expect(totals[1]).toMatchObject({ income: 0, expense: 0 }); // acc-1 → acc-2 is internal
    expect(totals[0]).toMatchObject({ expense: 75 });
  });
  it('collects every movement of a set of accounts', () => {
    expect(transactionsForAccounts(data, ['acc-9']).map((t) => t.id)).toEqual(['e']);
  });
});
