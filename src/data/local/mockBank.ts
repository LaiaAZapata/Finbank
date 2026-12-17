import {
  DEFAULT_PAGE_SIZE,
  TRANSFER_ERROR_MESSAGES,
  firstErrorCode,
  makeReference,
  queryTransactions,
  transactionsForAccounts,
  validateTransfer,
  type DirectionFilter,
  type Page,
  type Transaction,
  type TransactionQuery,
  type TransferRequest,
} from '@/domain';
import { AppError } from '../errors';
import type { MockDb } from '../mocks';

/**
 * Business operations over the mock database. Pure TypeScript with no React Native
 * imports, so the JSON Server (server/index.ts) and the in-app repository run the same code.
 */
export class MockBank {
  constructor(private readonly db: MockDb) {}

  get data(): MockDb {
    return this.db;
  }

  search(q: TransactionQuery): Page<Transaction> {
    return queryTransactions(this.db.transactions, q);
  }

  forAccounts(accountIds: string[]): Transaction[] {
    return transactionsForAccounts(this.db.transactions, accountIds);
  }

  findTransaction(id: string): Transaction {
    const tx = this.db.transactions.find((t) => t.id === id);
    if (!tx) throw new AppError('not_found', 'Movimiento no encontrado', { status: 404 });
    return tx;
  }

  transfer(req: TransferRequest, now: Date = new Date()): Transaction {
    const origin = this.db.accounts.find((a) => a.id === req.fromAccountId);
    const ownDestination = this.db.accounts.find((a) => a.id === req.toAccountId);
    const beneficiary = this.db.beneficiaries.find((b) => b.accountId === req.toAccountId);
    const destination = ownDestination
      ? { accountId: ownDestination.id, currency: ownDestination.currency }
      : beneficiary
        ? { accountId: beneficiary.accountId, currency: beneficiary.currency }
        : undefined;

    const errors = validateTransfer({ origin, destination, amount: req.amount, description: req.description });
    const code = firstErrorCode(errors);
    if (code || !origin) {
      const c = code ?? 'MISSING_ORIGIN';
      throw new AppError('validation', TRANSFER_ERROR_MESSAGES[c], { status: 422, code: c });
    }

    const amount = Math.round(req.amount * 100) / 100;
    origin.balance = Math.round((origin.balance - amount) * 100) / 100;
    if (ownDestination) ownDestination.balance = Math.round((ownDestination.balance + amount) * 100) / 100;

    const seq = this.db.transactions.length + 1;
    const tx: Transaction = {
      id: `tx-${now.getTime().toString(36)}-${seq}`,
      amount,
      date: now.toISOString(),
      type: 'retiro',
      fromAccountId: origin.id,
      toAccountId: req.toAccountId,
      description: req.description.trim() || 'Transferencia',
      channel: 'transferencia',
      counterparty: ownDestination ? (ownDestination.alias ?? 'Cuenta propia') : (beneficiary?.name ?? ''),
      reference: makeReference(now, now.getTime() + seq),
    };
    this.db.transactions.unshift(tx);
    return tx;
  }
}

/** Parses query-string values (strings) into a TransactionQuery. Used by the server. */
export function parseSearchParams(params: Record<string, unknown>): TransactionQuery {
  const str = (k: string) => (typeof params[k] === 'string' && params[k] !== '' ? (params[k] as string) : undefined);
  const num = (k: string) => {
    const v = str(k);
    if (v === undefined) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };
  const direction = str('direction');
  const type = str('type');
  return {
    accountId: str('accountId') ?? '',
    query: str('q'),
    direction: direction === 'in' || direction === 'out' || direction === 'all' ? (direction as DirectionFilter) : undefined,
    type: type === 'depósito' || type === 'retiro' ? type : undefined,
    dateFrom: str('dateFrom'),
    dateTo: str('dateTo'),
    minAmount: num('minAmount'),
    maxAmount: num('maxAmount'),
    page: num('page') ?? 1,
    pageSize: num('pageSize') ?? DEFAULT_PAGE_SIZE,
  };
}
