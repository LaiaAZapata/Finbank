import type { Account, Beneficiary, Card, Page, Transaction, UserProfile } from './entities';
import type { TransactionQuery } from './transactions';
import type { TransferRequest } from './transfer';

/**
 * Port the presentation layer depends on. Two adapters implement it:
 * an HTTP one (JSON Server) and an in-memory one (bundled JSON mocks).
 */
export interface BankRepository {
  /** Profiles the signed-in user can act as (personal, business, a child's account…). */
  getProfiles(): Promise<UserProfile[]>;
  getProfile(profileId: string): Promise<UserProfile>;
  getAccounts(ownerId: string): Promise<Account[]>;
  getCards(ownerId: string): Promise<Card[]>;
  getBeneficiaries(ownerId: string): Promise<Beneficiary[]>;
  searchTransactions(query: TransactionQuery): Promise<Page<Transaction>>;
  /** Every movement of the given accounts (used for summaries and charts). */
  getTransactionsForAccounts(accountIds: string[]): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction>;
  transfer(request: TransferRequest): Promise<Transaction>;
}
