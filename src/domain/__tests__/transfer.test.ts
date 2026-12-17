import { DAILY_LIMIT, firstErrorCode, hasErrors, makeReference, validateTransfer } from '../transfer';

const origin = { id: 'acc-1', balance: 80000, currency: 'DOP' as const };
const destination = { accountId: 'ext-luis', currency: 'DOP' as const };

describe('validateTransfer', () => {
  it('accepts a valid transfer', () => {
    expect(hasErrors(validateTransfer({ origin, destination, amount: 1500, description: 'Almuerzo' }))).toBe(false);
  });
  it('requires origin and destination (no default account)', () => {
    const errors = validateTransfer({ amount: 10, description: '' });
    expect(errors).toEqual({ origin: 'MISSING_ORIGIN', destination: 'MISSING_DESTINATION' });
    expect(firstErrorCode(errors)).toBe('MISSING_ORIGIN');
  });
  it('rejects same account and currency mismatch', () => {
    expect(validateTransfer({ origin, destination: { accountId: 'acc-1', currency: 'DOP' }, amount: 1, description: '' }).destination).toBe('SAME_ACCOUNT');
    expect(validateTransfer({ origin, destination: { accountId: 'x', currency: 'USD' }, amount: 1, description: '' }).destination).toBe('CURRENCY_MISMATCH');
  });
  it.each([null, 0, -5])('rejects invalid amount %p', (amount) => {
    expect(validateTransfer({ origin, destination, amount, description: '' }).amount).toBe('INVALID_AMOUNT');
  });
  it('rejects insufficient funds', () => {
    expect(validateTransfer({ origin, destination, amount: 80000.01, description: '' }).amount).toBe('INSUFFICIENT_FUNDS');
  });
  it('enforces the daily limit only when asked (server side)', () => {
    const input = { origin, destination, amount: DAILY_LIMIT.DOP + 1, description: '' };
    expect(validateTransfer(input).amount).toBe('LIMIT_EXCEEDED');
    expect(validateTransfer(input, { enforceLimit: false }).amount).toBeUndefined();
  });
  it('limits the description length', () => {
    expect(validateTransfer({ origin, destination, amount: 1, description: 'x'.repeat(61) }).description).toBe('DESCRIPTION_TOO_LONG');
  });
});

describe('makeReference', () => {
  it('builds FB-YYMMDD-XXXX references', () => {
    expect(makeReference(new Date(2026, 11, 7), 123456)).toMatch(/^FB-261207-[0-9A-Z]{4}$/);
  });
});
