import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { BiometricsScreen, PinScreen, SmsScreen, TokenDoneScreen, UnlockScreen, WelcomeScreen } from '@/screens/onboarding';
import { DEMO_SMS_CODE, useOnboardingStore, useSessionStore } from '@/state';
import { renderWithProviders } from '@/test/render';

const press = async (digits: string) => {
  for (const d of digits) await fireEvent.press(screen.getByTestId(`key-${d}`));
  await act(async () => {
    jest.advanceTimersByTime(200);
  });
};

beforeEach(async () => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  await act(() => {
    useSessionStore.getState().resetDevice();
    useOnboardingStore.getState().reset();
  });
});
afterEach(() => jest.useRealTimers());

describe('FinToken onboarding', () => {
  it('new device: welcome invites to activate the FinToken', async () => {
    await renderWithProviders(<WelcomeScreen />);
    await fireEvent.press(screen.getByTestId('start-onboarding'));
    expect(router.push).toHaveBeenCalledWith('/onboarding');
  });

  it('SMS step rejects a wrong code and accepts the right one', async () => {
    await renderWithProviders(<SmsScreen />);
    await fireEvent.changeText(screen.getByTestId('sms-input'), '111111');
    await fireEvent.press(screen.getByTestId('verify-sms'));
    expect(screen.getByText(/Ese código no coincide/)).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId('sms-input'), DEMO_SMS_CODE);
    await fireEvent.press(screen.getByTestId('verify-sms'));
    expect(router.push).toHaveBeenCalledWith('/onboarding/pin');
  });

  it('PIN step rejects weak PINs, then requires a matching confirmation', async () => {
    await renderWithProviders(<PinScreen />);
    await press('1234');
    expect(screen.getByText(/muy fácil de adivinar/)).toBeTruthy();
    await press('2580');
    expect(screen.getByText('Confírmalo')).toBeTruthy();
    await press('2581');
    expect(screen.getByText(/no coinciden/)).toBeTruthy();
    await press('2580');
    await press('2580');
    expect(useOnboardingStore.getState().pin).toBe('2580');
    expect(router.push).toHaveBeenCalledWith('/onboarding/biometrics');
  });

  it('biometrics step activates the token and the done screen signs in', async () => {
    await act(() => useOnboardingStore.getState().setPin('2580'));
    await renderWithProviders(<BiometricsScreen />);
    await fireEvent.press(screen.getByTestId('enable-biometrics'));
    expect(useSessionStore.getState().token).toMatchObject({ biometrics: true });
    expect(router.replace).toHaveBeenCalledWith('/onboarding/done');

    await renderWithProviders(<TokenDoneScreen />);
    expect(screen.getByTestId('token-code')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('enter-app'));
    expect(useSessionStore.getState().profileId).toBe('usr-001');
  });
});

describe('returning user', () => {
  beforeEach(async () => {
    await act(() => useSessionStore.getState().activateToken({ biometrics: false, pin: '2580', seed: 7 }));
  });

  it('welcome offers a PIN sign-in', async () => {
    await renderWithProviders(<WelcomeScreen />);
    expect(screen.getByText('Entrar con mi PIN')).toBeTruthy();
  });

  it('unlock signs in with the right PIN and counts wrong attempts', async () => {
    await renderWithProviders(<UnlockScreen />);
    await press('1111');
    expect(screen.getByText('PIN incorrecto. Te quedan 4 intentos.')).toBeTruthy();
    await press('2580');
    expect(useSessionStore.getState().profileId).toBe('usr-001');
    expect(router.replace).toHaveBeenCalledWith('/');
  });
});
