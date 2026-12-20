import type { BankRepository, TransactionQuery, TransferRequest } from '@/domain';
import { AppError } from '../errors';
import { createMockDb } from '../mocks';
import { MockBank } from './mockBank';

export interface LocalRepositoryOptions {
  /** Simulated network latency range in ms. */
  latency?: [number, number];
  /** Probability (0-1) that a read fails with a network error, to exercise error states. */
  failureRate?: number;
  bank?: MockBank;
  random?: () => number;
}

/**
 * In-memory adapter over the bundled JSON mocks (Option B of the spec).
 * Used when no API URL is configured so the app also runs with zero setup.
 */
export class LocalBankRepository implements BankRepository {
  private readonly bank: MockBank;
  private readonly latency: [number, number];
  private readonly failureRate: number;
  private readonly random: () => number;

  constructor(opts: LocalRepositoryOptions = {}) {
    this.bank = opts.bank ?? new MockBank(createMockDb());
    this.latency = opts.latency ?? [350, 900];
    this.failureRate = opts.failureRate ?? 0;
    this.random = opts.random ?? Math.random;
  }

  private async simulate<T>(work: () => T, canFail = true): Promise<T> {
    const [min, max] = this.latency;
    const wait = min + this.random() * Math.max(0, max - min);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    if (canFail && this.random() < this.failureRate) throw new AppError('network', 'Fallo de red simulado');
    return work();
  }

  getProfiles() {
    return this.simulate(() => this.bank.data.profiles.map((p) => ({ ...p })));
  }

  getProfile(profileId: string) {
    return this.simulate(() => {
      const p = this.bank.data.profiles.find((x) => x.id === profileId);
      if (!p) throw new AppError('not_found', 'Perfil no encontrado', { status: 404 });
      return { ...p };
    });
  }

  getAccounts(ownerId: string) {
    return this.simulate(() => this.bank.data.accounts.filter((a) => a.ownerId === ownerId).map((a) => ({ ...a })));
  }

  getCards(ownerId: string) {
    return this.simulate(() => {
      const ids = new Set(this.bank.data.accounts.filter((a) => a.ownerId === ownerId).map((a) => a.id));
      return this.bank.data.cards.filter((c) => ids.has(c.accountId)).map((c) => ({ ...c }));
    });
  }

  getBeneficiaries(ownerId: string) {
    return this.simulate(() => this.bank.data.beneficiaries.filter((b) => b.ownerId === ownerId).map((b) => ({ ...b })));
  }

  searchTransactions(query: TransactionQuery) {
    return this.simulate(() => this.bank.search(query));
  }

  getTransactionsForAccounts(accountIds: string[]) {
    return this.simulate(() => this.bank.forAccounts(accountIds));
  }

  getTransaction(id: string) {
    return this.simulate(() => ({ ...this.bank.findTransaction(id) }));
  }

  transfer(request: TransferRequest) {
    return this.simulate(() => this.bank.transfer(request), false);
  }
}
