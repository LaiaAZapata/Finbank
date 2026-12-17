import type { Account, Beneficiary, Transaction } from './entities';
import { formatDateTime } from './dates';
import { formatMoney, maskAccountNumber } from './money';
import { channelLabel } from './transactions';

export interface PartyInfo {
  name: string;
  detail?: string;
  own: boolean;
}

/** Human label for an account id in a movement: own account, saved beneficiary or external party. */
export function describeParty(
  accountId: string,
  ctx: { accounts: Account[]; beneficiaries: Beneficiary[]; counterparty?: string },
): PartyInfo {
  const own = ctx.accounts.find((a) => a.id === accountId);
  if (own) return { name: own.alias ?? `Cuenta de ${own.type}`, detail: `${own.type === 'ahorros' ? 'Ahorros' : 'Corriente'} ${maskAccountNumber(own.number)}`, own: true };
  const ben = ctx.beneficiaries.find((b) => b.accountId === accountId);
  if (ben) return { name: ben.name, detail: `${ben.bank} ${maskAccountNumber(ben.number)}`, own: false };
  return { name: ctx.counterparty || 'Externo', own: false };
}

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);
}

/** Printable receipt (HTML → PDF with expo-print). Simulated: not a legal document. */
export function receiptHtml(tx: Transaction, from: PartyInfo, to: PartyInfo, currency: Account['currency']): string {
  const rows: [string, string][] = [
    ['Fecha', formatDateTime(tx.date)],
    ['Tipo', `${tx.type === 'depósito' ? 'Depósito' : 'Retiro'} · ${channelLabel(tx)}`],
    ['Concepto', tx.description],
    ['Desde', `${from.name}${from.detail ? ` (${from.detail})` : ''}`],
    ['Para', `${to.name}${to.detail ? ` (${to.detail})` : ''}`],
    ['Referencia', tx.reference ?? tx.id],
  ];
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Comprobante ${esc(tx.reference ?? tx.id)}</title>
<style>body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#0B1F33;padding:32px}
.bar{display:flex;height:6px;border-radius:3px;overflow:hidden;margin-bottom:24px}.bar i{flex:1}
h1{font-size:18px;margin:0 0 4px}.amt{font-size:34px;font-weight:800;margin:16px 0 4px}
table{width:100%;border-collapse:collapse;margin-top:20px}td{padding:10px 0;border-bottom:1px solid #DCE6F0;font-size:14px}
td:first-child{color:#4A5E73}td:last-child{text-align:right;font-weight:600}.ok{color:#0E8A55;font-weight:600}
small{display:block;margin-top:28px;color:#7D8FA3}</style></head><body>
<div class="bar"><i style="background:#FF6A13"></i><i style="background:#E6195C"></i><i style="background:#37C3C8"></i></div>
<h1>FinBank · Comprobante</h1><div class="ok">Completada</div>
<div class="amt">${esc(formatMoney(tx.amount, currency))}</div>
<table>${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>
<small>Comprobante simulado generado por la app de demostración FinBank.</small></body></html>`;
}
