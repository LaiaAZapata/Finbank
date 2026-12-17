import { formatDate, formatDateTime, isValidISODate, relativeDay, toISODate } from '../dates';

const now = new Date(2026, 11, 17, 10, 0);

describe('dates', () => {
  it('formats short dates in Spanish', () => {
    expect(formatDate(new Date(2026, 11, 14, 9).toISOString())).toBe('14 dic 2026');
  });
  it('formats 12h time with a. m. / p. m.', () => {
    expect(formatDateTime(new Date(2026, 0, 2, 15, 5).toISOString())).toBe('2 ene 2026, 3:05 p. m.');
    expect(formatDateTime(new Date(2026, 0, 2, 0, 7).toISOString())).toBe('2 ene 2026, 12:07 a. m.');
  });
  it('labels today, yesterday and older days', () => {
    expect(relativeDay(new Date(2026, 11, 17, 8).toISOString(), now)).toBe('Hoy');
    expect(relativeDay(new Date(2026, 11, 16, 23).toISOString(), now)).toBe('Ayer');
    expect(relativeDay(new Date(2026, 11, 3).toISOString(), now)).toBe('3 dic');
    expect(relativeDay(new Date(2025, 11, 3).toISOString(), now)).toBe('3 dic 2025');
  });
  it('validates YYYY-MM-DD strings', () => {
    expect(isValidISODate('2026-02-28')).toBe(true);
    expect(isValidISODate('2026-02-30')).toBe(false);
    expect(isValidISODate('28/02/2026')).toBe(false);
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
