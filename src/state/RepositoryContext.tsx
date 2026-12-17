import { createContext, useContext, type ReactNode } from 'react';
import type { BankRepository } from '@/domain';

const RepositoryContext = createContext<BankRepository | null>(null);

/** Dependency injection for the data layer: screens never import a concrete adapter. */
export function RepositoryProvider({ repository, children }: { repository: BankRepository; children: ReactNode }) {
  return <RepositoryContext.Provider value={repository}>{children}</RepositoryContext.Provider>;
}

export function useRepository(): BankRepository {
  const repo = useContext(RepositoryContext);
  if (!repo) throw new Error('useRepository must be used inside <RepositoryProvider>');
  return repo;
}
