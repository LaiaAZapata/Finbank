import { z } from 'zod';

/**
 * Domain entities. The required fields mirror the technical-test spec exactly;
 * optional fields are presentation extras the mock API also provides.
 */

export const CurrencySchema = z.enum(['DOP', 'USD']);
export type Currency = z.infer<typeof CurrencySchema>;

export const AccountTypeSchema = z.enum(['ahorros', 'corriente']);
export type AccountType = z.infer<typeof AccountTypeSchema>;

export const AccountSchema = z.object({
  id: z.string().min(1),
  balance: z.number(),
  currency: CurrencySchema,
  type: AccountTypeSchema,
  ownerId: z.string().min(1),
  /** Extra: full account number shown in headers and receipts. */
  number: z.string().optional(),
  /** Extra: friendly name, e.g. "Ahorros pesos". */
  alias: z.string().optional(),
});
export type Account = z.infer<typeof AccountSchema>;

/** Extra: what kind of profile it is (shown in the profile switcher). */
export const ProfileKindSchema = z.enum(['personal', 'empresa', 'menor']);
export type ProfileKind = z.infer<typeof ProfileKindSchema>;

export const PROFILE_KIND_LABEL: Record<ProfileKind, string> = {
  personal: 'Personal',
  empresa: 'Empresa',
  menor: 'Cuenta infantil',
};

export const UserProfileSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  avatar: z.string(),
  /** Extra: payment handle used on the profile QR. */
  handle: z.string().optional(),
  kind: ProfileKindSchema.optional(),
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

export const TransactionTypeSchema = z.enum(['depósito', 'retiro']);
export type TransactionType = z.infer<typeof TransactionTypeSchema>;

/** Extra: how the movement happened, used only for the row subtitle. */
export const TransactionChannelSchema = z.enum([
  'compra',
  'debito_automatico',
  'devolucion',
  'abono',
  'transferencia',
  'retiro_cajero',
]);
export type TransactionChannel = z.infer<typeof TransactionChannelSchema>;

export const TransactionSchema = z.object({
  id: z.string().min(1),
  amount: z.number().positive(),
  date: z.iso.datetime({ offset: true }),
  type: TransactionTypeSchema,
  fromAccountId: z.string().min(1),
  toAccountId: z.string().min(1),
  description: z.string(),
  channel: TransactionChannelSchema.optional(),
  /** Extra: display name of the external party (merchant, payer, payee). */
  counterparty: z.string().optional(),
  reference: z.string().optional(),
});
export type Transaction = z.infer<typeof TransactionSchema>;

/** Extra entity: a credit card linked to one account; its movements are that account's. */
export const CardSchema = z.object({
  id: z.string().min(1),
  accountId: z.string().min(1),
  last4: z.string().length(4),
  holder: z.string(),
  network: z.enum(['visa', 'mastercard']),
  expiry: z.string(),
  creditLimit: z.number().nonnegative(),
});
export type Card = z.infer<typeof CardSchema>;

/** Extra entity: a saved third-party account the user can transfer to. */
export const BeneficiarySchema = z.object({
  id: z.string().min(1),
  ownerId: z.string().min(1),
  name: z.string().min(1),
  bank: z.string(),
  accountId: z.string().min(1),
  number: z.string(),
  currency: CurrencySchema,
});
export type Beneficiary = z.infer<typeof BeneficiarySchema>;

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}
