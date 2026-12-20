import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { monthlyTotals, type Account, type TransactionFilters, type TransferRequest } from '@/domain';
import { useRepository } from './RepositoryContext';
import { DEFAULT_PROFILE_ID, useSessionStore } from './sessionStore';

export const queryKeys = {
  profiles: ['profiles'] as const,
  profile: (id: string) => ['profile', id] as const,
  accounts: (ownerId: string) => ['accounts', ownerId] as const,
  cards: (ownerId: string) => ['cards', ownerId] as const,
  beneficiaries: (ownerId: string) => ['beneficiaries', ownerId] as const,
  transactions: (accountId: string, filters: TransactionFilters) => ['transactions', accountId, filters] as const,
  allTransactions: (accountIds: string[]) => ['transactions', 'all', accountIds] as const,
  recent: (accountId: string, limit: number) => ['transactions', accountId, 'recent', limit] as const,
  transaction: (id: string) => ['transaction', id] as const,
};

export function useProfileId(): string {
  return useSessionStore((s) => s.profileId) ?? DEFAULT_PROFILE_ID;
}

export function useProfiles() {
  const repo = useRepository();
  return useQuery({ queryKey: queryKeys.profiles, queryFn: () => repo.getProfiles() });
}

export function useProfile() {
  const repo = useRepository();
  const id = useProfileId();
  return useQuery({ queryKey: queryKeys.profile(id), queryFn: () => repo.getProfile(id) });
}

export function useAccounts() {
  const repo = useRepository();
  const id = useProfileId();
  return useQuery({ queryKey: queryKeys.accounts(id), queryFn: () => repo.getAccounts(id) });
}

export function useAccount(accountId: string | undefined) {
  const accounts = useAccounts();
  const account = useMemo(() => accounts.data?.find((a) => a.id === accountId), [accounts.data, accountId]);
  return { ...accounts, account };
}

export function useCards() {
  const repo = useRepository();
  const id = useProfileId();
  return useQuery({ queryKey: queryKeys.cards(id), queryFn: () => repo.getCards(id) });
}

export function useBeneficiaries() {
  const repo = useRepository();
  const id = useProfileId();
  return useQuery({ queryKey: queryKeys.beneficiaries(id), queryFn: () => repo.getBeneficiaries(id) });
}

/** Paginated, filtered movements of one account (infinite scroll). */
export function useTransactionSearch(accountId: string | undefined, filters: TransactionFilters, pageSize = 20) {
  const repo = useRepository();
  return useInfiniteQuery({
    queryKey: queryKeys.transactions(accountId ?? '', filters),
    enabled: !!accountId,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => repo.searchTransactions({ accountId: accountId ?? '', ...filters, page: pageParam, pageSize }),
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
  });
}

/** Latest movements of one account for the Home preview. */
export function useRecentTransactions(accountId: string | undefined, limit = 4) {
  const repo = useRepository();
  return useQuery({
    queryKey: queryKeys.recent(accountId ?? '', limit),
    enabled: !!accountId,
    queryFn: () => repo.searchTransactions({ accountId: accountId ?? '', page: 1, pageSize: limit }),
  });
}

export function useTransaction(id: string | undefined) {
  const repo = useRepository();
  return useQuery({
    queryKey: queryKeys.transaction(id ?? ''),
    enabled: !!id,
    queryFn: () => repo.getTransaction(id ?? ''),
  });
}

/** Income vs expense per month across every account in one currency (chart on Home / Gastos). */
export function useMonthlySummary(accounts: Account[] | undefined, months = 6) {
  const repo = useRepository();
  const ids = useMemo(() => (accounts ?? []).map((a) => a.id), [accounts]);
  const query = useQuery({
    queryKey: queryKeys.allTransactions(ids),
    enabled: ids.length > 0,
    queryFn: () => repo.getTransactionsForAccounts(ids),
  });
  const data = useMemo(() => (query.data ? monthlyTotals(query.data, ids, months) : undefined), [query.data, ids, months]);
  return { ...query, data, transactions: query.data };
}

export function useTransfer() {
  const repo = useRepository();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (req: TransferRequest) => repo.transfer(req),
    onSuccess: (tx) => {
      qc.setQueryData(queryKeys.transaction(tx.id), tx);
      void qc.invalidateQueries({ queryKey: ['accounts'] });
      void qc.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}
