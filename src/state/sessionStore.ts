import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from './storage';

/** Profile used on the very first sign-in; afterwards the last active profile is kept. */
export const DEFAULT_PROFILE_ID = 'usr-001';

export interface FinToken {
  /** Secret used to derive the rotating 6-digit code (simulated soft token, not real crypto). */
  seed: number;
  activatedAt: string;
  biometrics: boolean;
  /** Non-reversible fingerprint of the token PIN (demo only, not a real KDF). */
  pinHash: string;
}

interface SessionState {
  /** Active profile while signed in (null = signed out). */
  profileId: string | null;
  /** Last active profile, kept after sign-out so the next sign-in returns to it. */
  lastProfileId: string | null;
  startedAt: string | null;
  token: FinToken | null;
  hasHydrated: boolean;
  signIn: (profileId?: string) => void;
  signOut: () => void;
  /** Changes the active profile without signing out. */
  switchProfile: (profileId: string) => void;
  activateToken: (opts: { biometrics: boolean; pin: string; seed?: number }) => void;
  resetDevice: () => void;
  setHydrated: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      profileId: null,
      lastProfileId: null,
      startedAt: null,
      token: null,
      hasHydrated: false,
      signIn: (profileId) => {
        const id = profileId ?? get().lastProfileId ?? DEFAULT_PROFILE_ID;
        set({ profileId: id, lastProfileId: id, startedAt: new Date().toISOString() });
      },
      signOut: () => set({ profileId: null, startedAt: null }),
      switchProfile: (profileId) => {
        if (!get().profileId) return;
        set({ profileId, lastProfileId: profileId });
      },
      activateToken: ({ biometrics, pin, seed }) => {
        const s = seed ?? Math.floor(Math.random() * 1_000_000_000);
        set({ token: { seed: s, activatedAt: new Date().toISOString(), biometrics, pinHash: hashPin(pin, s) } });
      },
      resetDevice: () => set({ profileId: null, lastProfileId: null, startedAt: null, token: null }),
      setHydrated: () => set({ hasHydrated: true }),
    }),
    {
      name: 'finbank.session',
      storage: persistStorage,
      partialize: ({ profileId, lastProfileId, startedAt, token }) => ({ profileId, lastProfileId, startedAt, token }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);

/** Simulated TOTP: a 6-digit code that changes every `period` seconds. */
export function tokenCode(seed: number, at: number = Date.now(), period = 30): string {
  const step = Math.floor(at / 1000 / period);
  let h = (seed ^ (step * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return String(h % 1_000_000).padStart(6, '0');
}

export function secondsLeft(at: number = Date.now(), period = 30): number {
  return period - (Math.floor(at / 1000) % period);
}

/** Demo-only PIN fingerprint (FNV-1a salted with the token seed). */
export function hashPin(pin: string, seed: number): string {
  let h = 0x811c9dc5;
  for (const ch of `${seed}:${pin}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16);
}

export function verifyPin(token: FinToken, pin: string): boolean {
  return hashPin(pin, token.seed) === token.pinHash;
}
