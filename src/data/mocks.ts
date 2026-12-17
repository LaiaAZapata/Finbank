import type { Account, Beneficiary, Card, Transaction, UserProfile } from '@/domain';
import accountsJson from '../../data/accounts.json';
import beneficiariesJson from '../../data/beneficiaries.json';
import cardsJson from '../../data/cards.json';
import profilesJson from '../../data/profiles.json';
import transactionsJson from '../../data/transactions.json';

/** Day the mock dataset was generated around (newest movement). */
export const MOCK_ANCHOR = new Date(2026, 11, 16);

const DAY = 86_400_000;

/**
 * Shifts every movement by whole days so the newest one lands on "yesterday".
 * Keeps "Hoy / Ayer", the 6-month chart and the date presets meaningful whenever
 * the app is reviewed, instead of freezing them on the generation date.
 */
export function rebaseDates<T extends { date: string }>(items: readonly T[], now: Date = new Date()): T[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const shiftDays = Math.round((today.getTime() - MOCK_ANCHOR.getTime()) / DAY) - 1;
  if (shiftDays === 0) return items.map((x) => ({ ...x }));
  return items.map((x) => ({ ...x, date: new Date(new Date(x.date).getTime() + shiftDays * DAY).toISOString() }));
}

export interface MockDb {
  profiles: UserProfile[];
  accounts: Account[];
  cards: Card[];
  beneficiaries: Beneficiary[];
  transactions: Transaction[];
}

/** Fresh, mutable copy of the bundled mocks. */
export function createMockDb(now: Date = new Date()): MockDb {
  return {
    profiles: structuredCloneSafe(profilesJson as UserProfile[]),
    accounts: structuredCloneSafe(accountsJson as Account[]),
    cards: structuredCloneSafe(cardsJson as Card[]),
    beneficiaries: structuredCloneSafe(beneficiariesJson as Beneficiary[]),
    transactions: rebaseDates(transactionsJson as Transaction[], now),
  };
}

function structuredCloneSafe<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
