import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from './storage';

/** The spec's single demo profile. The store keeps an id so more profiles would fit later. */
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
  profileId: string | null;
  startedAt: string | null;
  token: FinToken | null;
  hasHydrated: boolean;
  signIn: (profileId?: string) => void;
  signOut: () => void;
  activateToken: (opts: { biometrics: boolean; pin: string; seed?: number }) => void;
  resetDevice: () => void;
  setHydrated: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      profileId: null,
      startedAt: null,
      token: null,
      hasHydrated: false,
      signIn: (profileId = DEFAULT_PROFILE_ID) => set({ profileId, startedAt: new Date().toISOString() }),
      signOut: () => set({ profileId: null, startedAt: null }),
      activateToken: ({ biometrics, pin, seed }) => {
        const s = seed ?? Math.floor(Math.random() * 1_000_000_000);
        set({ token: { seed: s, activatedAt: new Date().toISOString(), biometrics, pinHash: hashPin(pin, s) } });
      },
      resetDevice: () => set({ profileId: null, startedAt: null, token: null }),
      setHydrated: () => set({ hasHydrated: true }),
    }),
    {
      name: 'finbank.session',
      storage: persistStorage,
      partialize: ({ profileId, startedAt, token }) => ({ profileId, startedAt, token }),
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
  let h = 0x811c9dc5 ^ seed;
  for (const ch of `${seed}:${pin}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16);
}

export function verifyPin(token: FinToken, pin: string): boolean {
  return hashPin(pin, token.seed) === token.pinHash;
}
