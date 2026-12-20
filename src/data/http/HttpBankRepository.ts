import { z } from 'zod';
import {
  AccountSchema,
  BeneficiarySchema,
  CardSchema,
  TransactionSchema,
  UserProfileSchema,
  type BankRepository,
  type Page,
  type Transaction,
  type TransactionQuery,
  type TransferRequest,
} from '@/domain';
import { AppError } from '../errors';
import type { HttpClient } from './httpClient';

function parse<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) throw new AppError('parse', `Respuesta inesperada: ${result.error.issues[0]?.message ?? ''}`);
  return result.data;
}

/** Talks to the JSON Server mock API (see server/index.ts). Every response is validated with Zod. */
export class HttpBankRepository implements BankRepository {
  constructor(private readonly http: HttpClient) {}

  async getProfiles() {
    const { data } = await this.http.get<unknown>('/profiles');
    return parse(z.array(UserProfileSchema), data);
  }

  async getProfile(profileId: string) {
    const { data } = await this.http.get<unknown>(`/profiles/${encodeURIComponent(profileId)}`);
    return parse(UserProfileSchema, data);
  }

  async getAccounts(ownerId: string) {
    const { data } = await this.http.get<unknown>('/accounts', { ownerId });
    return parse(z.array(AccountSchema), data);
  }

  async getCards(ownerId: string) {
    const accounts = await this.getAccounts(ownerId);
    const { data } = await this.http.get<unknown>('/cards');
    const ids = new Set(accounts.map((a) => a.id));
    return parse(z.array(CardSchema), data).filter((c) => ids.has(c.accountId));
  }

  async getBeneficiaries(ownerId: string) {
    const { data } = await this.http.get<unknown>('/beneficiaries', { ownerId });
    return parse(z.array(BeneficiarySchema), data);
  }

  async searchTransactions(q: TransactionQuery): Promise<Page<Transaction>> {
    const { data } = await this.http.get<unknown>('/transactions/search', {
      accountId: q.accountId,
      q: q.query,
      direction: q.direction,
      type: q.type,
      dateFrom: q.dateFrom,
      dateTo: q.dateTo,
      minAmount: q.minAmount,
      maxAmount: q.maxAmount,
      page: q.page,
      pageSize: q.pageSize,
    });
    const page = parse(
      z.object({
        items: z.array(TransactionSchema),
        page: z.number(),
        pageSize: z.number(),
        total: z.number(),
        hasMore: z.boolean(),
      }),
      data,
    );
    return page;
  }

  async getTransactionsForAccounts(accountIds: string[]) {
    const { data } = await this.http.get<unknown>('/transactions/search', {
      accountIds: accountIds.join(','),
      pageSize: 1000,
    });
    return parse(z.object({ items: z.array(TransactionSchema) }), data).items;
  }

  async getTransaction(id: string) {
    const { data } = await this.http.get<unknown>(`/transactions/${encodeURIComponent(id)}`);
    return parse(TransactionSchema, data);
  }

  async transfer(request: TransferRequest) {
    const { data } = await this.http.post<unknown>('/transfers', request);
    return parse(TransactionSchema, data);
  }
}
