import { formatMoney, maskAccountNumber, parseAmount } from '../money';

describe('formatMoney', () => {
  it('formats DOP with thousands separators and two decimals', () => {
    expect(formatMoney(12500.5, 'DOP')).toBe('RD$12,500.50');
  });
  it('formats USD and negative values', () => {
    expect(formatMoney(-1320.4, 'USD')).toBe('-US$1,320.40');
  });
  it('adds a plus sign only when asked', () => {
    expect(formatMoney(10, 'DOP', { sign: true })).toBe('+RD$10.00');
    expect(formatMoney(0, 'DOP', { sign: true })).toBe('RD$0.00');
  });
  it('rounds to cents', () => {
    expect(formatMoney(0.005, 'DOP')).toMatch(/^RD\$0\.0[01]$/);
    expect(formatMoney(1234567.891, 'DOP')).toBe('RD$1,234,567.89');
  });
});

describe('parseAmount', () => {
  it.each([
    ['1500', 1500],
    ['1,250.5', 1250.5],
    [' 99.99 ', 99.99],
  ])('parses %p', (input, expected) => expect(parseAmount(input)).toBe(expected));

  it.each(['', 'abc', '1.234', '-5', '1..2'])('rejects %p', (input) => expect(parseAmount(input)).toBeNull());
});

describe('maskAccountNumber', () => {
  it('keeps the last four digits', () => expect(maskAccountNumber('9600214587')).toBe('•••• 4587'));
  it('handles missing numbers', () => expect(maskAccountNumber(undefined)).toBe(''));
});
