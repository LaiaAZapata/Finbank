import { AppError } from '../errors';
import { MockBank, parseSearchParams } from '../local/mockBank';
import { createMockDb, rebaseDates, MOCK_ANCHOR } from '../mocks';

const now = new Date(2026, 11, 17, 10);
const fresh = () => new MockBank(createMockDb(now));

describe('MockBank.transfer', () => {
  it('moves money between own accounts and records the movement', () => {
    const bank = fresh();
    const before1 = bank.data.accounts.find((a) => a.id === 'acc-001')!.balance;
    const before3 = bank.data.accounts.find((a) => a.id === 'acc-003')!.balance;
    const tx = bank.transfer({ fromAccountId: 'acc-001', toAccountId: 'acc-003', amount: 1000, description: ' Pago ' }, now);
    expect(bank.data.accounts.find((a) => a.id === 'acc-001')!.balance).toBeCloseTo(before1 - 1000);
    expect(bank.data.accounts.find((a) => a.id === 'acc-003')!.balance).toBeCloseTo(before3 + 1000);
    expect(tx).toMatchObject({ type: 'retiro', description: 'Pago', channel: 'transferencia' });
    expect(bank.data.transactions[0]).toBe(tx);
    expect(bank.findTransaction(tx.id)).toBe(tx);
  });

  it('pays a beneficiary and uses their name as counterparty', () => {
    const tx = fresh().transfer({ fromAccountId: 'acc-001', toAccountId: 'ext-luis', amount: 50, description: '' }, now);
    expect(tx.counterparty).toBe('Luis Peña');
    expect(tx.description).toBe('Transferencia');
  });

  it.each([
    [{ fromAccountId: 'acc-001', toAccountId: 'ext-luis', amount: 60000 }, 'LIMIT_EXCEEDED'],
    [{ fromAccountId: 'acc-001', toAccountId: 'ext-luis', amount: 10_000_000 }, 'INSUFFICIENT_FUNDS'],
    [{ fromAccountId: 'acc-001', toAccountId: 'ext-marcos', amount: 10 }, 'CURRENCY_MISMATCH'],
    [{ fromAccountId: 'nope', toAccountId: 'ext-luis', amount: 10 }, 'MISSING_ORIGIN'],
    [{ fromAccountId: 'acc-001', toAccountId: 'unknown', amount: 10 }, 'MISSING_DESTINATION'],
  ])('rejects %p with %s and leaves balances untouched', (req, code) => {
    const bank = fresh();
    const snapshot = JSON.stringify(bank.data.accounts);
    try {
      bank.transfer({ description: '', ...req }, now);
      throw new Error('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(AppError);
      expect((e as AppError).code).toBe(code);
      expect((e as AppError).status).toBe(422);
    }
    expect(JSON.stringify(bank.data.accounts)).toBe(snapshot);
  });

  it('throws not_found for unknown transactions', () => {
    expect(() => fresh().findTransaction('nope')).toThrow(expect.objectContaining({ kind: 'not_found' }));
  });
});

describe('parseSearchParams', () => {
  it('parses query-string values and drops invalid ones', () => {
    expect(parseSearchParams({ accountId: 'a', q: 'uber', direction: 'in', type: 'retiro', minAmount: '10', maxAmount: 'x', page: '2' })).toMatchObject({
      accountId: 'a', query: 'uber', direction: 'in', type: 'retiro', minAmount: 10, maxAmount: undefined, page: 2, pageSize: 20,
    });
    expect(parseSearchParams({ direction: 'sideways', type: 'otro' })).toMatchObject({ accountId: '', direction: undefined, type: undefined });
  });
});

describe('rebaseDates', () => {
  it('keeps dates when reviewing the day after the anchor', () => {
    const items = [{ date: new Date(2026, 11, 16, 9).toISOString() }];
    expect(rebaseDates(items, new Date(2026, 11, 17))[0]!.date).toBe(items[0]!.date);
  });
  it('shifts so the newest movement lands on yesterday', () => {
    const items = [{ date: new Date(MOCK_ANCHOR.getFullYear(), MOCK_ANCHOR.getMonth(), MOCK_ANCHOR.getDate(), 9).toISOString() }];
    const shifted = new Date(rebaseDates(items, new Date(2027, 2, 10))[0]!.date);
    expect(shifted.getMonth()).toBe(2);
    expect(shifted.getDate()).toBe(9);
  });
});
