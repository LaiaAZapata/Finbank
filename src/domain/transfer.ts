import type { Account, Currency } from './entities';

export const DAILY_LIMIT: Record<Currency, number> = { DOP: 50_000, USD: 1_000 };
export const MAX_DESCRIPTION = 60;

export interface TransferDestination {
  accountId: string;
  currency: Currency;
  name: string;
  number?: string;
  own: boolean;
  bank?: string;
}

export interface TransferRequest {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description: string;
}

export type TransferErrorCode =
  | 'MISSING_ORIGIN'
  | 'MISSING_DESTINATION'
  | 'SAME_ACCOUNT'
  | 'INVALID_AMOUNT'
  | 'CURRENCY_MISMATCH'
  | 'INSUFFICIENT_FUNDS'
  | 'LIMIT_EXCEEDED'
  | 'DESCRIPTION_TOO_LONG';

export const TRANSFER_ERROR_MESSAGES: Record<TransferErrorCode, string> = {
  MISSING_ORIGIN: 'Elige la cuenta desde donde envías.',
  MISSING_DESTINATION: 'Elige a quién le envías.',
  SAME_ACCOUNT: 'La cuenta de origen y destino no puede ser la misma.',
  INVALID_AMOUNT: 'Escribe un monto mayor que cero.',
  CURRENCY_MISMATCH: 'Solo puedes transferir entre cuentas de la misma moneda.',
  INSUFFICIENT_FUNDS: 'No tienes saldo suficiente en esta cuenta.',
  LIMIT_EXCEEDED: 'El monto supera tu límite diario de transferencias.',
  DESCRIPTION_TOO_LONG: `El concepto puede tener hasta ${MAX_DESCRIPTION} caracteres.`,
};

export interface TransferValidationInput {
  origin?: Pick<Account, 'id' | 'balance' | 'currency'>;
  destination?: Pick<TransferDestination, 'accountId' | 'currency'>;
  amount: number | null;
  description: string;
}

export type FieldErrors = Partial<Record<'origin' | 'destination' | 'amount' | 'description', TransferErrorCode>>;

/**
 * Business rules for a transfer. Used by the form, the local repository and the mock server.
 * The form skips the daily limit on purpose: that rule lives on the "bank" side, so a transfer
 * over the limit reaches the server and comes back as a realistic error.
 */
export function validateTransfer(input: TransferValidationInput, opts: { enforceLimit?: boolean } = {}): FieldErrors {
  const enforceLimit = opts.enforceLimit ?? true;
  const errors: FieldErrors = {};
  const { origin, destination, amount, description } = input;
  if (!origin) errors.origin = 'MISSING_ORIGIN';
  if (!destination) errors.destination = 'MISSING_DESTINATION';
  if (origin && destination) {
    if (origin.id === destination.accountId) errors.destination = 'SAME_ACCOUNT';
    else if (origin.currency !== destination.currency) errors.destination = 'CURRENCY_MISMATCH';
  }
  if (amount == null || !(amount > 0)) errors.amount = 'INVALID_AMOUNT';
  else if (origin) {
    if (amount > origin.balance) errors.amount = 'INSUFFICIENT_FUNDS';
    else if (enforceLimit && amount > DAILY_LIMIT[origin.currency]) errors.amount = 'LIMIT_EXCEEDED';
  }
  if (description.trim().length > MAX_DESCRIPTION) errors.description = 'DESCRIPTION_TOO_LONG';
  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function firstErrorCode(errors: FieldErrors): TransferErrorCode | undefined {
  return errors.origin ?? errors.destination ?? errors.amount ?? errors.description;
}

/** Reference shown on receipts: FB-YYMMDD-XXXX. */
export function makeReference(date: Date, seed: number): string {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const tail = Math.abs(Math.floor(seed)).toString(36).toUpperCase().slice(-4).padStart(4, '0');
  return `FB-${yy}${mm}${dd}-${tail}`;
}
