import type { Account, Beneficiary, Transaction } from '../entities';
import { describeParty, receiptSvg } from '../receipt';

const accounts: Account[] = [{ id: 'acc-1', balance: 1, currency: 'DOP', type: 'ahorros', ownerId: 'u', number: '9600214587', alias: 'Ahorros pesos' }];
const beneficiaries: Beneficiary[] = [{ id: 'b', ownerId: 'u', name: 'Luis Peña', bank: 'FinBank', accountId: 'ext-luis', number: '9600998812', currency: 'DOP' }];

describe('describeParty', () => {
  it('describes own accounts, beneficiaries and external parties', () => {
    expect(describeParty('acc-1', { accounts, beneficiaries })).toEqual({ name: 'Ahorros pesos', detail: 'Ahorros •••• 4587', own: true });
    expect(describeParty('ext-luis', { accounts, beneficiaries })).toMatchObject({ name: 'Luis Peña', own: false });
    expect(describeParty('ext-x', { accounts, beneficiaries, counterparty: 'Jumbo' })).toEqual({ name: 'Jumbo', own: false });
  });
});

describe('receiptSvg', () => {
  const tx: Transaction = { id: 't', amount: 1500, date: new Date(2026, 11, 1).toISOString(), type: 'retiro', fromAccountId: 'acc-1', toAccountId: 'ext-luis', description: '<b>pizza</b> & "refresco"', reference: 'FB-261201-AAAA', channel: 'transferencia', counterparty: 'Luis Peña' };
  const from = { name: 'Ahorros pesos', detail: 'Ahorros •••• 4587', own: true };
  const to = { name: 'Luis Peña', detail: 'FinBank •••• 8812', own: false };

  it('is a 1080×1560 image with the amount, parties and reference', () => {
    const svg = receiptSvg(tx, from, to, 'DOP');
    expect(svg).toMatch(/^<svg [^>]*width="1080" height="1560"/);
    expect(svg).toContain('RD$1,500.00');
    expect(svg).toContain('Transferencia completada');
    expect(svg).toContain('Para Luis Peña');
    expect(svg).toContain('Ahorros •••• 4587');
    expect(svg).toContain('FB-261201-AAAA');
  });

  it('escapes user text so it cannot break the SVG', () => {
    const svg = receiptSvg(tx, from, to, 'DOP');
    expect(svg).toContain('&lt;b&gt;pizza&lt;/b&gt; &amp; &quot;refresco&quot;');
    expect(svg).not.toContain('<b>');
  });

  it('shortens long values and uses the given fonts', () => {
    const long = { ...tx, description: 'Cuota del viaje a Samaná con los amigos del trabajo de diciembre', channel: 'compra' as const };
    const svg = receiptSvg(long, from, to, 'USD', { incoming: true, fonts: { regular: 'R', bold: 'B' } });
    expect(svg).toContain('Movimiento completado');
    expect(svg).toContain('US$1,500.00');
    expect(svg).toContain('…');
    expect(svg).not.toContain('de diciembre');
    expect(svg).toContain('font-family="B"');
    expect(svg).toContain('De Luis Peña');
  });
});
