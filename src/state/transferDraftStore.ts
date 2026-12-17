import { create } from 'zustand';

/** Draft of the transfer being built, so "Editar" or "Intentar de nuevo" keep what the user typed. */
interface TransferDraftState {
  fromAccountId?: string;
  toAccountId?: string;
  amountText: string;
  description: string;
  set: (patch: Partial<Omit<TransferDraftState, 'set' | 'reset'>>) => void;
  reset: () => void;
}

const EMPTY = { fromAccountId: undefined, toAccountId: undefined, amountText: '', description: '' };

export const useTransferDraft = create<TransferDraftState>()((set) => ({
  ...EMPTY,
  set: (patch) => set(patch),
  reset: () => set(EMPTY),
}));
