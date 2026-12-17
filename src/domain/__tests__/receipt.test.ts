import type { Account, Beneficiary, Transaction } from '../entities';
import { describeParty, receiptHtml } from '../receipt';

const accounts: Account[] = [{ id: 'acc-1', balance: 1, currency: 'DOP', type: 'ahorros', ownerId: 'u', number: '9600214587', alias: 'Ahorros pesos' }];
const beneficiaries: Beneficiary[] = [{ id: 'b', ownerId: 'u', name: 'Luis Peña', bank: 'FinBank', accountId: 'ext-luis', number: '9600998812', currency: 'DOP' }];

describe('describeParty', () => {
  it('describes own accounts, beneficiaries and external parties', () => {
    expect(describeParty('acc-1', { accounts, beneficiaries })).toEqual({ name: 'Ahorros pesos', detail: 'Ahorros •••• 4587', own: true });
    expect(describeParty('ext-luis', { accounts, beneficiaries })).toMatchObject({ name: 'Luis Peña', own: false });
    expect(describeParty('ext-x', { accounts, beneficiaries, counterparty: 'Jumbo' })).toEqual({ name: 'Jumbo', own: false });
  });
});

describe('receiptHtml', () => {
  it('includes the amount, reference and escapes user text', () => {
    const tx: Transaction = { id: 't', amount: 1500, date: new Date(2026, 11, 1).toISOString(), type: 'retiro', fromAccountId: 'acc-1', toAccountId: 'ext-luis', description: '<b>pizza</b>', reference: 'FB-261201-AAAA' };
    const html = receiptHtml(tx, { name: 'A', own: true }, { name: 'B', own: false }, 'DOP');
    expect(html).toContain('RD$1,500.00');
    expect(html).toContain('FB-261201-AAAA');
    expect(html).toContain('&lt;b&gt;pizza&lt;/b&gt;');
    expect(html).not.toContain('<b>pizza</b>');
  });
});
