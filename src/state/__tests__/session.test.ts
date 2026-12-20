import { act } from '@testing-library/react-native';
import { toQueryFilters } from '@/hooks/useTransactionFilters';
import { responsiveFor, sizeClassFor } from '@/hooks/useResponsive';
import { hashPin, secondsLeft, tokenCode, useSessionStore, verifyPin } from '../sessionStore';
import { useTransferDraft } from '../transferDraftStore';
import { usePreferencesStore } from '../preferencesStore';

describe('session store', () => {
  beforeEach(async () => {
    await act(() => useSessionStore.getState().resetDevice());
  });

  it('activates the FinToken, signs in and out keeping the token', async () => {
    await act(() => useSessionStore.getState().activateToken({ biometrics: true, pin: '2580', seed: 42 }));
    await act(() => useSessionStore.getState().signIn());
    expect(useSessionStore.getState().profileId).toBe('usr-001');
    await act(() => useSessionStore.getState().signOut());
    const s = useSessionStore.getState();
    expect(s.profileId).toBeNull();
    expect(s.token?.biometrics).toBe(true);
    expect(verifyPin(s.token!, '2580')).toBe(true);
    expect(verifyPin(s.token!, '0000')).toBe(false);
  });

  it('switches the active profile and remembers it after signing out', async () => {
    const s = () => useSessionStore.getState();
    await act(() => s().switchProfile('usr-002'));
    expect(s().profileId).toBeNull(); // ignored while signed out
    await act(() => s().signIn());
    expect(s().profileId).toBe('usr-001');
    await act(() => s().switchProfile('usr-002'));
    expect(s().profileId).toBe('usr-002');
    await act(() => s().signOut());
    await act(() => s().signIn());
    expect(s().profileId).toBe('usr-002');
    await act(() => s().resetDevice());
    await act(() => s().signIn());
    expect(s().profileId).toBe('usr-001');
  });

  it('reset removes the token from the device', async () => {
    await act(() => useSessionStore.getState().activateToken({ biometrics: false, pin: '1357' }));
    await act(() => useSessionStore.getState().resetDevice());
    expect(useSessionStore.getState().token).toBeNull();
  });
});

describe('FinToken code', () => {
  it('is 6 digits, stable within a 30 s window and changes after it', async () => {
    const t0 = Date.UTC(2026, 11, 17, 10, 0, 0);
    expect(tokenCode(42, t0)).toMatch(/^\d{6}$/);
    expect(tokenCode(42, t0 + 29_000)).toBe(tokenCode(42, t0));
    expect(tokenCode(42, t0 + 30_000)).not.toBe(tokenCode(42, t0));
    expect(tokenCode(43, t0)).not.toBe(tokenCode(42, t0));
    expect(secondsLeft(t0)).toBe(30);
    expect(secondsLeft(t0 + 25_000)).toBe(5);
  });
  it('hashes PINs per seed', async () => {
    expect(hashPin('1234', 1)).not.toBe(hashPin('1234', 2));
  });
});

describe('other stores', () => {
  it('keeps and resets the transfer draft', async () => {
    await act(() => useTransferDraft.getState().set({ fromAccountId: 'acc-001', amountText: '10' }));
    expect(useTransferDraft.getState()).toMatchObject({ fromAccountId: 'acc-001', amountText: '10' });
    await act(() => useTransferDraft.getState().reset());
    expect(useTransferDraft.getState()).toMatchObject({ fromAccountId: undefined, amountText: '' });
  });
  it('toggles preferences', async () => {
    await act(() => usePreferencesStore.getState().setThemeMode('dark'));
    await act(() => usePreferencesStore.getState().toggleBalances());
    expect(usePreferencesStore.getState()).toMatchObject({ themeMode: 'dark', hideBalances: true });
    await act(() => usePreferencesStore.getState().toggleBalances());
  });
});

describe('toQueryFilters', () => {
  const now = new Date(2026, 11, 17);
  it('maps UI state to domain filters', async () => {
    expect(toQueryFilters({ direction: 'all', datePreset: 'all' }, '  ', now)).toEqual({});
    expect(toQueryFilters({ direction: 'out', datePreset: 'today', minAmount: 5 }, ' uber ', now)).toEqual({
      query: 'uber', direction: 'out', dateFrom: '2026-12-17', dateTo: '2026-12-17', minAmount: 5,
    });
    expect(toQueryFilters({ direction: 'all', datePreset: 'range', dateFrom: '2026-11-01' }, '', now)).toEqual({ dateFrom: '2026-11-01' });
  });
});

describe('responsive size classes (spec: 320×426, 320×470, 480×640)', () => {
  it.each([
    [320, 426, 'small'],
    [320, 470, 'small'],
    [390, 844, 'normal'],
    [480, 640, 'large'],
  ] as const)('%i×%i → %s', (w, h, expected) => expect(sizeClassFor(w, h)).toBe(expected));
  it('uses more columns and wider gutters on large screens', async () => {
    expect(responsiveFor(480, 640)).toMatchObject({ columns: 2, gutter: 28 });
    expect(responsiveFor(320, 426)).toMatchObject({ columns: 1, compact: true });
  });
});
