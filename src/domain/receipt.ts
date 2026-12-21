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
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}

function clip(s: string, max: number): string {
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

export interface ReceiptFonts {
  regular: string;
  bold: string;
}

/** System fallbacks: an SVG drawn into a canvas (web download) can't use the app's loaded fonts. */
export const RECEIPT_WEB_FONTS: ReceiptFonts = {
  regular: "Poppins, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  bold: "Poppins, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
};

export const RECEIPT_SIZE = { width: 1080, height: 1560 } as const;

/**
 * Stylised receipt as an SVG (1080×1560), saved as an image from the detail screen.
 * Pure string so it renders the same with react-native-svg and in the browser. Simulated: not a legal document.
 */
export function receiptSvg(
  tx: Transaction,
  from: PartyInfo,
  to: PartyInfo,
  currency: Account['currency'],
  opts: { incoming?: boolean; fonts?: ReceiptFonts } = {},
): string {
  const f = opts.fonts ?? RECEIPT_WEB_FONTS;
  const { width: W, height: H } = RECEIPT_SIZE;
  const ink = '#0B1F33';
  const muted = '#5B6F84';
  const line = '#DCE6F0';
  const title = tx.channel === 'transferencia' ? 'Transferencia completada' : 'Movimiento completado';
  const amount = formatMoney(tx.amount, currency);
  const who = clip(tx.counterparty || tx.description, 34);
  const text = (x: number, y: number, size: number, value: string, o: { bold?: boolean; color?: string; anchor?: string; spacing?: number } = {}) =>
    `<text x="${x}" y="${y}" font-family="${esc(o.bold ? f.bold : f.regular)}" font-size="${size}" font-weight="${o.bold ? 700 : 400}" fill="${o.color ?? ink}" text-anchor="${o.anchor ?? 'start'}"${o.spacing ? ` letter-spacing="${o.spacing}"` : ''}>${esc(value)}</text>`;

  const rows: { label: string; value: string; detail?: string }[] = [
    { label: 'Fecha', value: formatDateTime(tx.date) },
    { label: 'Tipo', value: `${tx.type === 'depósito' ? 'Depósito' : 'Retiro'} · ${channelLabel(tx)}` },
    { label: 'Concepto', value: tx.description },
    { label: 'Desde', value: from.name, detail: from.detail },
    { label: 'Para', value: to.name, detail: to.detail },
  ];
  let y = 820;
  const rowSvg = rows
    .map((r) => {
      const h = r.detail ? 112 : 84;
      const out =
        text(130, y + 46, 30, r.label, { color: muted }) +
        text(950, y + 46, 32, clip(r.value, 30), { bold: true, anchor: 'end' }) +
        (r.detail ? text(950, y + 88, 26, clip(r.detail, 34), { color: muted, anchor: 'end' }) : '') +
        `<rect x="130" y="${y + h - 2}" width="820" height="2" fill="${line}"/>`;
      y += h;
      return out;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#0A7CC4"/>
<path d="M70 70h940a36 36 0 0 1 36 36v644a40 40 0 0 0 0 80v664a36 36 0 0 1-36 36H70a36 36 0 0 1-36-36V830a40 40 0 0 0 0-80V106a36 36 0 0 1 36-36z" fill="#FFFFFF"/>
<clipPath id="hd"><path d="M70 70h940a36 36 0 0 1 36 36v284H34V106a36 36 0 0 1 36-36z"/></clipPath>
<g clip-path="url(#hd)"><rect x="34" y="70" width="1012" height="320" fill="#EAF4FC"/>
<g transform="translate(786 165) scale(0.75)"><path d="M0 300V160a160 160 0 0 1 320 0v140h-60V160a100 100 0 0 0-200 0v140z" fill="#FF6A13"/><path d="M60 300V160a100 100 0 0 1 200 0v140h-50V160a50 50 0 0 0-100 0v140z" fill="#E6195C"/><path d="M110 300V160a50 50 0 0 1 100 0v140z" fill="#37C3C8"/></g></g>
<g transform="translate(130 140) scale(0.9)"><rect width="100" height="100" rx="23" fill="#0A7CC4"/><path d="M28 84V47a27 27 0 0 1 54 0v37H66V47a11 11 0 0 0-22 0v37z" fill="#FF6A13"/><rect x="16" y="52" width="40" height="13" fill="#FFFFFF"/><rect x="66" y="64" width="16" height="20" fill="#E6195C"/><path d="M44 84a14 14 0 0 1 14-14v14z" fill="#37C3C8"/></g>
${text(240, 205, 50, 'FinBank', { bold: true, color: '#0A4E7C' })}
${text(130, 310, 30, 'COMPROBANTE', { bold: true, color: '#0A7CC4', spacing: 4 })}
<circle cx="540" cy="460" r="56" fill="#E3F6EC"/><path d="M514 461l18 18 36-38" fill="none" stroke="#0E8A55" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
${text(540, 570, 34, title, { bold: true, color: '#0E8A55', anchor: 'middle' })}
${text(540, 668, 92, amount, { bold: true, anchor: 'middle' })}
${text(540, 726, 32, `${opts.incoming ? 'De' : 'Para'} ${who}`, { color: muted, anchor: 'middle' })}
<path d="M110 790H970" stroke="${line}" stroke-width="4" stroke-dasharray="18 14" stroke-linecap="round"/>
${rowSvg}
<rect x="130" y="${y + 30}" width="820" height="122" rx="24" fill="#F2F6FA"/>
${text(170, y + 80, 26, 'Referencia', { color: muted })}
${text(170, y + 126, 36, tx.reference ?? tx.id, { bold: true, spacing: 2 })}
${text(540, H - 66, 24, 'Comprobante simulado · App de demostración FinBank', { color: muted, anchor: 'middle' })}
</svg>`;
}
