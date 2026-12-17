const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHS_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export function monthShort(index: number): string {
  return MONTHS[((index % 12) + 12) % 12] ?? '';
}
export function monthLong(index: number): string {
  return MONTHS_LONG[((index % 12) + 12) % 12] ?? '';
}

function pad(n: number) {
  return n.toString().padStart(2, '0');
}

/** "14 dic 2026" */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${monthShort(d.getMonth())} ${d.getFullYear()}`;
}

/** "14 dic 2026, 3:05 p. m." */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const h = d.getHours();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${formatDate(iso)}, ${h12}:${pad(d.getMinutes())} ${h < 12 ? 'a. m.' : 'p. m.'}`;
}

/** "Hoy", "Ayer" or "14 dic" — used as list section headers. */
export function relativeDay(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(now) - start(d)) / 86_400_000);
  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Ayer';
  return `${d.getDate()} ${monthShort(d.getMonth())}${d.getFullYear() !== now.getFullYear() ? ` ${d.getFullYear()}` : ''}`;
}

/** Local YYYY-MM-DD for a Date. */
export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Validates a "YYYY-MM-DD" string typed by the user. */
export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00`);
  return !Number.isNaN(d.getTime()) && toISODate(d) === value;
}
