import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from './storage';

export type ThemeMode = 'system' | 'light' | 'dark';

interface PreferencesState {
  themeMode: ThemeMode;
  hideBalances: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleBalances: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      themeMode: 'system',
      hideBalances: false,
      setThemeMode: (themeMode) => set({ themeMode }),
      toggleBalances: () => set((s) => ({ hideBalances: !s.hideBalances })),
    }),
    { name: 'finbank.preferences', storage: persistStorage },
  ),
);
