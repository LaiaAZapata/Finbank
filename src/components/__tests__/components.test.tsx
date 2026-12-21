import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Money } from '@/components/atoms';
import { TransactionRow } from '@/components/molecules';
import { FiltersSheet, RouteLoader, groupByDay } from '@/components/organisms';
import type { Transaction } from '@/domain';
import { EMPTY_FILTERS } from '@/hooks/useTransactionFilters';
import { usePreferencesStore } from '@/state/preferencesStore';
import { renderWithProviders } from '@/test/render';

const base: Transaction = {
  id: 'tx-1',
  amount: 1500,
  date: new Date(2026, 11, 14, 15, 5).toISOString(),
  type: 'retiro',
  fromAccountId: 'acc-1',
  toAccountId: 'ext-shop',
  description: 'Jumbo',
  counterparty: 'Jumbo',
  channel: 'compra',
};

describe('TransactionRow', () => {
  it('shows an outcome with a minus sign and the channel', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<TransactionRow transaction={base} accountId="acc-1" currency="DOP" onPress={onPress} />);
    expect(screen.getByText('-RD$1,500.00')).toBeTruthy();
    expect(screen.getByText(/Compra con tarjeta/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledWith(base);
  });

  it('shows an income with a plus sign and accessible label', async () => {
    await renderWithProviders(<TransactionRow transaction={{ ...base, toAccountId: 'acc-1', fromAccountId: 'ext' }} accountId="acc-1" currency="DOP" />);
    expect(screen.getByText('+RD$1,500.00')).toBeTruthy();
    expect(screen.getByLabelText(/^Ingreso Jumbo/)).toBeTruthy();
  });
});

describe('Money', () => {
  afterEach(async () => {
    await act(() => usePreferencesStore.setState({ hideBalances: false }));
  });
  it('hides hideable balances when the preference is on', async () => {
    await act(() => usePreferencesStore.setState({ hideBalances: true }));
    await render(<Money amount={100} currency="DOP" hideable />);
    expect(screen.getByLabelText('Saldo oculto')).toBeTruthy();
    expect(screen.queryByText('RD$100.00')).toBeNull();
  });
});

describe('groupByDay', () => {
  it('inserts one header per day', async () => {
    const now = new Date(2026, 11, 15, 12);
    const items = groupByDay(
      [
        { ...base, id: 'a', date: new Date(2026, 11, 15, 9).toISOString() },
        { ...base, id: 'b', date: new Date(2026, 11, 15, 8).toISOString() },
        { ...base, id: 'c', date: new Date(2026, 11, 14, 8).toISOString() },
      ],
      now,
    );
    expect(items.map((i) => (i.kind === 'header' ? i.label : i.key))).toEqual(['Hoy', 'a', 'b', 'Ayer', 'c']);
  });
});

describe('FiltersSheet', () => {
  const setup = async () => {
    const onApply = jest.fn();
    await renderWithProviders(<FiltersSheet visible value={EMPTY_FILTERS} currency="DOP" onApply={onApply} onClose={jest.fn()} />);
    return onApply;
  };

  it('applies type and amount filters typed as numbers', async () => {
    const onApply = await setup();
    await fireEvent.press(screen.getByText('Gastos'));
    await fireEvent.changeText(screen.getByTestId('min-amount'), '100');
    await fireEvent.changeText(screen.getByTestId('max-amount'), '5,000abc');
    await fireEvent.press(screen.getByTestId('apply-filters'));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ direction: 'out', minAmount: 100, maxAmount: 5000 }));
  });

  it('blocks a minimum greater than the maximum', async () => {
    const onApply = await setup();
    await fireEvent.changeText(screen.getByTestId('min-amount'), '900');
    await fireEvent.changeText(screen.getByTestId('max-amount'), '100');
    await fireEvent.press(screen.getByTestId('apply-filters'));
    expect(onApply).not.toHaveBeenCalled();
    expect(screen.getByText('Debe ser mayor que el mínimo')).toBeTruthy();
  });

  it('validates the custom date range', async () => {
    const onApply = await setup();
    await fireEvent.press(screen.getByText('Rango'));
    await fireEvent.changeText(screen.getByPlaceholderText('2026-11-01'), '2026-13-01');
    await fireEvent.press(screen.getByTestId('apply-filters'));
    expect(onApply).not.toHaveBeenCalled();
    expect(screen.getByText('Usa el formato AAAA-MM-DD')).toBeTruthy();
  });

  it('has no account filter (the account was chosen before)', async () => {
    await setup();
    expect(screen.queryByText(/Cuenta/)).toBeNull();
  });
});

describe('RouteLoader', () => {
  it('announces loading while visible and hides from screen readers otherwise', async () => {
    const view = await renderWithProviders(<RouteLoader visible />);
    expect(screen.getByLabelText('Cargando')).toBeTruthy();
    expect(screen.getByTestId('route-loader').props.pointerEvents).toBe('none');
    await view.rerender(<RouteLoader visible={false} />);
    expect(screen.queryByLabelText('Cargando')).toBeNull();
    expect(screen.getByTestId('route-loader', { includeHiddenElements: true }).props.importantForAccessibility).toBe('no-hide-descendants');
  });
});
