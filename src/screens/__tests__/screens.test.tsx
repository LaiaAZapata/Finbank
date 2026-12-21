import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { HomeScreen } from '@/screens/HomeScreen';
import { MovementsScreen } from '@/screens/MovementsScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { TransactionDetailScreen } from '@/screens/TransactionDetailScreen';
import { TransferScreen } from '@/screens/TransferScreen';
import { TransferResultScreen } from '@/screens/TransferResultScreen';
import { useSessionStore } from '@/state/sessionStore';
import { useTransferDraft } from '@/state/transferDraftStore';
import { makeRepository, renderWithProviders } from '@/test/render';

beforeEach(async () => {
  jest.clearAllMocks();
  await act(() => useTransferDraft.getState().reset());
  await act(() => useSessionStore.getState().resetDevice());
});

describe('Home (integration)', () => {
  it('shows the total balance, accounts and the card movements', async () => {
    await renderWithProviders(<HomeScreen />);
    expect(await screen.findByTestId('total-balance')).toHaveTextContent('RD$107,860.75');
    expect(screen.getByText('Mis cuentas')).toBeTruthy();
    expect(await screen.findByText('Movimientos •••• 4821')).toBeTruthy();
    expect(await screen.findByTestId('income-expense-chart')).toBeTruthy();
  });

  it('shows recent account movements for a profile without credit cards', async () => {
    await act(() => useSessionStore.getState().signIn('usr-003'));
    await renderWithProviders(<HomeScreen />);
    expect(await screen.findByText('Mateo')).toBeTruthy();
    expect(await screen.findByText('Últimos movimientos')).toBeTruthy();
    expect(screen.queryByText('Tarjetas de crédito')).toBeNull();
    expect((await screen.findAllByText(/Depósito familiar|Cajero FinBank|Depósito en ventanilla/)).length).toBeGreaterThan(0);
  });

  it('opens the profile switcher from the avatar', async () => {
    await act(() => useSessionStore.getState().signIn());
    await renderWithProviders(<HomeScreen />);
    await fireEvent.press(await screen.findByTestId('home-avatar'));
    await fireEvent.press(await screen.findByTestId('profile-option-usr-002'));
    expect(await screen.findByText('Estudio Creativo CM')).toBeTruthy();
    expect(await screen.findByText('Movimientos •••• 7305')).toBeTruthy();
  });

  it('shows an error with retry when the API is down', async () => {
    await renderWithProviders(<HomeScreen />, { repository: makeRepository({ failureRate: 1 }).repository });
    expect(await screen.findByTestId('error-state')).toBeTruthy();
    expect(screen.getByText('Sin conexión')).toBeTruthy();
  });
});

describe('Movements (integration)', () => {
  it('lists the account movements with a pagination counter', async () => {
    await renderWithProviders(<MovementsScreen accountId="acc-001" />);
    expect(await screen.findByTestId('account-header')).toBeTruthy();
    expect((await screen.findAllByText('Grupo Ramos')).length).toBeGreaterThan(0);
    expect(await screen.findByText(/Mostrando 20 de \d+/)).toBeTruthy();
  });

  it('filters by direction and search text, and shows the empty state', async () => {
    await renderWithProviders(<MovementsScreen accountId="acc-001" />);
    await screen.findByText(/Mostrando 20 de/);
    await fireEvent.press(screen.getByTestId('direction-in'));
    await waitFor(() => expect(screen.queryByText('EDESUR')).toBeNull());
    await fireEvent.changeText(screen.getByTestId('search-input'), 'zzz-nada');
    expect(await screen.findByTestId('empty-state', {}, { timeout: 3000 })).toBeTruthy();
    expect(screen.getByText('No encontramos movimientos')).toBeTruthy();
  });

  it('shows the card in the header for card accounts and opens the detail', async () => {
    await renderWithProviders(<MovementsScreen accountId="acc-003" cardId="card-001" />);
    expect(await screen.findByLabelText(/terminada en 4821/)).toBeTruthy();
    const rows = await screen.findAllByLabelText(/^(Gasto|Ingreso) /);
    await fireEvent.press(rows[0]!);
    expect(router.push).toHaveBeenCalledWith(expect.objectContaining({ pathname: '/transactions/[id]' }));
  });
});

describe('Transaction detail (integration)', () => {
  it('shows amount, accounts involved and the receipt button', async () => {
    await renderWithProviders(<TransactionDetailScreen id="tx-0217" accountId="acc-001" />);
    expect(await screen.findByTestId('detail-amount')).toHaveTextContent('+RD$48,500.00');
    expect(screen.getByText('Ahorros pesos\nAhorros •••• 4587')).toBeTruthy();
    expect(screen.getByTestId('download-receipt')).toBeTruthy();
  });

  it('previews the styled receipt and saves it as an image', async () => {
    const { captureRef } = jest.requireMock('react-native-view-shot') as { captureRef: jest.Mock };
    const { shareAsync } = jest.requireMock('expo-sharing') as { shareAsync: jest.Mock };
    await renderWithProviders(<TransactionDetailScreen id="tx-0217" accountId="acc-001" />);
    await fireEvent.press(await screen.findByTestId('download-receipt'));
    expect(await screen.findByTestId('receipt-sheet')).toBeTruthy();
    expect(screen.getByTestId('receipt-preview')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('save-receipt'));
    await waitFor(() => expect(shareAsync).toHaveBeenCalledWith('file:///tmp/receipt.png', expect.objectContaining({ mimeType: 'image/png' })));
    expect(captureRef).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ format: 'png', width: 1080, height: 1560 }));
  });

  it('shows not found for unknown ids', async () => {
    await renderWithProviders(<TransactionDetailScreen id="nope" />);
    expect(await screen.findByText('No lo encontramos')).toBeTruthy();
  });
});

describe('Transfer (integration)', () => {
  it('requires choosing origin and destination: there is no default account', async () => {
    await renderWithProviders(<TransferScreen />);
    await screen.findAllByText('Ahorros pesos');
    await fireEvent.press(screen.getByTestId('transfer-continue'));
    expect(screen.getByText('Elige la cuenta desde donde envías.')).toBeTruthy();
    expect(screen.getByText('Elige a quién le envías.')).toBeTruthy();
    expect(screen.queryByTestId('confirm-sheet')).toBeNull();
  });

  it('blocks amounts above the balance before reaching the server', async () => {
    await renderWithProviders(<TransferScreen />);
    await fireEvent.press((await screen.findAllByLabelText(/^Cuenta de tu tarjeta/))[0]!);
    await fireEvent.press(screen.getByLabelText(/^Luis Peña/));
    await fireEvent.changeText(screen.getByTestId('amount-input'), '999999');
    await fireEvent.press(screen.getByTestId('transfer-continue'));
    expect(screen.getByText('No tienes saldo suficiente en esta cuenta.')).toBeTruthy();
  });

  it('confirms in the bottom sheet and lands on the success screen', async () => {
    const { bank, repository } = makeRepository();
    await renderWithProviders(<TransferScreen />, { repository });
    await fireEvent.press((await screen.findAllByLabelText(/^Ahorros pesos/))[0]!);
    await fireEvent.press(screen.getByLabelText(/^Luis Peña/));
    await fireEvent.changeText(screen.getByTestId('amount-input'), '1500');
    await fireEvent.changeText(screen.getByTestId('description-input'), 'Almuerzo');
    await fireEvent.press(screen.getByTestId('transfer-continue'));
    expect(await screen.findByText('Confirma tu envío')).toBeTruthy();
    expect(screen.getByText('Gratis')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('confirm-transfer'));
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith({ pathname: '/transfer/result', params: { status: 'success', id: expect.any(String) } }),
    );
    expect(bank.data.transactions[0]).toMatchObject({ amount: 1500, description: 'Almuerzo', toAccountId: 'ext-luis' });
  });

  it('sends the user to the error screen when the bank rejects it (daily limit)', async () => {
    await renderWithProviders(<TransferScreen initialFrom="acc-001" />);
    await fireEvent.press(await screen.findByLabelText(/^Luis Peña/));
    await fireEvent.changeText(screen.getByTestId('amount-input'), '60000');
    await fireEvent.press(screen.getByTestId('transfer-continue'));
    await fireEvent.press(await screen.findByTestId('confirm-transfer'));
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith({
        pathname: '/transfer/result',
        params: { status: 'error', kind: 'validation', message: 'El monto supera tu límite diario de transferencias.' },
      }),
    );
  });

  it('renders the error result with retry', async () => {
    await renderWithProviders(<TransferResultScreen status="error" kind="validation" message="El monto supera tu límite diario de transferencias." />);
    expect(screen.getByText('No se pudo enviar')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('retry-transfer'));
    expect(router.replace).toHaveBeenCalledWith('/transfer');
  });
});

describe('Profile (integration)', () => {
  it('switches the active profile and shows only its accounts', async () => {
    await act(() => useSessionStore.getState().signIn());
    await act(() => useTransferDraft.getState().set({ fromAccountId: 'acc-001', amountText: '500' }));
    await renderWithProviders(<ProfileScreen />);
    expect(await screen.findByTestId('profile-kind')).toHaveTextContent('Perfil activo · Personal');
    await fireEvent.press(screen.getByTestId('switch-profile'));
    expect(await screen.findByTestId('profile-switcher')).toBeTruthy();
    expect(screen.getByTestId('profile-option-usr-001')).toBeSelected();
    await fireEvent.press(screen.getByTestId('profile-option-usr-002'));
    await waitFor(() => expect(screen.getByTestId('profile-name')).toHaveTextContent('Estudio Creativo CM'));
    expect(screen.getByTestId('profile-kind')).toHaveTextContent('Perfil activo · Empresa');
    expect(await screen.findByText('Operaciones')).toBeTruthy();
    expect(screen.queryByText('Ahorros dólares')).toBeNull();
    expect(useSessionStore.getState().profileId).toBe('usr-002');
    expect(useTransferDraft.getState().fromAccountId).toBeUndefined();
  });

  it('shows the profile with email and associated accounts', async () => {
    await renderWithProviders(<ProfileScreen />);
    expect(await screen.findByTestId('profile-email')).toHaveTextContent('claudia.martinez@finbank.do');
    expect(await screen.findByText('Ahorros dólares')).toBeTruthy();
    expect(screen.getByText('Cerrar sesión')).toBeTruthy();
  });
});
