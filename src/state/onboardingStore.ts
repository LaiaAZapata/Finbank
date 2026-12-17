import { create } from 'zustand';

/** Transient data collected during the FinToken activation (never persisted). */
interface OnboardingState {
  pin: string;
  setPin: (pin: string) => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()((set) => ({
  pin: '',
  setPin: (pin) => set({ pin }),
  reset: () => set({ pin: '' }),
}));

/** Simulated SMS code. A real bank would send it from the backend. */
export const DEMO_SMS_CODE = '482916';
export const DEMO_PHONE_TAIL = '4521';
