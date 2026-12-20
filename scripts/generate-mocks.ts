/**
 * Generates data/*.json deterministically (seeded PRNG) so the mocks are reproducible.
 * Run: npm run mocks:generate
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

let seed = 20261217;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)] as T;
const money = (min: number, max: number) => Math.round((min + rand() * (max - min)) * 100) / 100;

const OWNER = 'usr-001';
const profiles = [
  {
    id: OWNER,
    name: 'Claudia Martínez',
    email: 'claudia.martinez@finbank.do',
    avatar: 'https://i.pravatar.cc/200?img=47',
    handle: '@claudiam',
    kind: 'personal',
  },
  {
    id: 'usr-002',
    name: 'Estudio Creativo CM',
    email: 'pagos@estudiocm.do',
    avatar: '',
    handle: '@estudiocm',
    kind: 'empresa',
  },
  {
    id: 'usr-003',
    name: 'Mateo Martínez',
    email: 'mateo.martinez@finbank.do',
    avatar: 'https://i.pravatar.cc/200?img=12',
    kind: 'menor',
  },
];

const accounts = [
  { id: 'acc-001', balance: 84250.75, currency: 'DOP', type: 'ahorros', ownerId: OWNER, number: '9600214587', alias: 'Ahorros pesos' },
  { id: 'acc-002', balance: 1320.4, currency: 'USD', type: 'ahorros', ownerId: OWNER, number: '9600371142', alias: 'Ahorros dólares' },
  { id: 'acc-003', balance: 23610.0, currency: 'DOP', type: 'corriente', ownerId: OWNER, number: '9610058823', alias: 'Cuenta de tu tarjeta' },
  { id: 'acc-004', balance: 412380.2, currency: 'DOP', type: 'corriente', ownerId: 'usr-002', number: '9610774410', alias: 'Operaciones' },
  { id: 'acc-005', balance: 6840.0, currency: 'USD', type: 'ahorros', ownerId: 'usr-002', number: '9600883307', alias: 'Clientes exterior' },
  { id: 'acc-006', balance: 15420.0, currency: 'DOP', type: 'ahorros', ownerId: 'usr-003', number: '9600120934', alias: 'Ahorro infantil' },
];

const cards = [
  { id: 'card-001', accountId: 'acc-003', last4: '4821', holder: 'CLAUDIA MARTINEZ', network: 'visa', expiry: '08/29', creditLimit: 60000 },
  { id: 'card-002', accountId: 'acc-004', last4: '7305', holder: 'ESTUDIO CREATIVO CM', network: 'mastercard', expiry: '03/30', creditLimit: 250000 },
];

const beneficiaries = [
  { id: 'ben-001', ownerId: OWNER, name: 'Luis Peña', bank: 'FinBank', accountId: 'ext-luis', number: '9600998812', currency: 'DOP' },
  { id: 'ben-002', ownerId: OWNER, name: 'Ana Rosario', bank: 'Banco Popular', accountId: 'ext-ana', number: '7812004431', currency: 'DOP' },
  { id: 'ben-003', ownerId: OWNER, name: 'Marcos Díaz', bank: 'FinBank', accountId: 'ext-marcos', number: '9600551270', currency: 'USD' },
  { id: 'ben-004', ownerId: 'usr-002', name: 'Imprenta Lux', bank: 'Banreservas', accountId: 'ext-imprenta', number: '2400318876', currency: 'DOP' },
  { id: 'ben-005', ownerId: 'usr-002', name: 'Carla Jiménez (freelance)', bank: 'FinBank', accountId: 'ext-carla', number: '9600447719', currency: 'DOP' },
  { id: 'ben-006', ownerId: 'usr-003', name: 'Mamá (Claudia Martínez)', bank: 'FinBank', accountId: 'acc-001', number: '9600214587', currency: 'DOP' },
];

type Tx = {
  id: string; amount: number; date: string; type: 'depósito' | 'retiro';
  fromAccountId: string; toAccountId: string; description: string;
  channel: string; counterparty: string; reference: string;
};

const MERCHANTS = [
  ['Supermercado Nacional', 'ext-nacional', 600, 6500],
  ['Jumbo', 'ext-jumbo', 500, 5200],
  ['Uber', 'ext-uber', 180, 900],
  ['Pedidos Ya', 'ext-pedidosya', 350, 1800],
  ['Farmacia Carol', 'ext-carol', 250, 2400],
  ['Spotify', 'ext-spotify', 349, 349],
  ['Netflix', 'ext-netflix', 690, 690],
  ['Bravo', 'ext-bravo', 900, 4800],
  ['Shell Churchill', 'ext-shell', 1200, 3500],
  ['Café Santo Domingo', 'ext-cafe', 160, 520],
  ['Zara Ágora', 'ext-zara', 1900, 7800],
] as const;
const DEBITS = [
  ['EDESUR', 'ext-edesur', 1800, 4200],
  ['Claro', 'ext-claro', 1500, 2300],
  ['Seguro médico', 'ext-seguro', 2900, 2900],
] as const;

const tx: Tx[] = [];
let n = 1;
const now = new Date(2026, 11, 16, 18, 30);
const at = (daysAgo: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(7 + Math.floor(rand() * 14), Math.floor(rand() * 60), 0, 0);
  return d;
};
const ref = (d: Date) => `FB-${String(d.getFullYear()).slice(-2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${(n * 7919).toString(36).toUpperCase().slice(-4).padStart(4, '0')}`;
const push = (d: Date, t: Omit<Tx, 'id' | 'date' | 'reference'>) => {
  tx.push({ id: `tx-${String(n).padStart(4, '0')}`, date: d.toISOString(), reference: ref(d), ...t });
  n++;
};

for (let day = 180; day >= 0; day--) {
  const d0 = at(day);
  // Salary on the 15th and last day of the month → savings DOP.
  if (d0.getDate() === 15 || d0.getDate() === new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate()) {
    push(d0, { amount: 48500, type: 'depósito', fromAccountId: 'ext-empleador', toAccountId: 'acc-001', description: 'Nómina Grupo Ramos', channel: 'abono', counterparty: 'Grupo Ramos' });
  }
  if (d0.getDate() === 5) {
    const [name, id, lo, hi] = pick(DEBITS);
    push(at(day), { amount: money(lo, hi), type: 'retiro', fromAccountId: 'acc-001', toAccountId: id, description: `Pago ${name}`, channel: 'debito_automatico', counterparty: name });
    push(at(day), { amount: 690, type: 'retiro', fromAccountId: 'acc-003', toAccountId: 'ext-netflix', description: 'Netflix', channel: 'debito_automatico', counterparty: 'Netflix' });
  }
  if (d0.getDate() === 20) {
    push(at(day), { amount: 12000, type: 'retiro', fromAccountId: 'acc-001', toAccountId: 'acc-003', description: 'Pago tarjeta', channel: 'transferencia', counterparty: 'Tarjeta •••• 4821' });
    push(at(day), { amount: money(50, 180), type: 'depósito', fromAccountId: 'ext-remesas', toAccountId: 'acc-002', description: 'Remesa recibida', channel: 'abono', counterparty: 'Remesas Caribe' });
  }
  // 0-2 card purchases a day.
  const purchases = rand() < 0.35 ? 0 : rand() < 0.7 ? 1 : 2;
  for (let i = 0; i < purchases; i++) {
    const [name, id, lo, hi] = pick(MERCHANTS);
    push(at(day), { amount: money(lo, hi), type: 'retiro', fromAccountId: 'acc-003', toAccountId: id, description: name, channel: 'compra', counterparty: name });
  }
  if (rand() < 0.04) {
    const [name, id] = pick(MERCHANTS);
    push(at(day), { amount: money(300, 1500), type: 'depósito', fromAccountId: id, toAccountId: 'acc-003', description: `Devolución ${name}`, channel: 'devolucion', counterparty: name });
  }
  if (rand() < 0.08) {
    push(at(day), { amount: pick([1000, 2000, 3000, 5000]), type: 'retiro', fromAccountId: 'acc-001', toAccountId: 'ext-atm', description: 'Retiro cajero Av. Lincoln', channel: 'retiro_cajero', counterparty: 'Cajero FinBank' });
  }
  if (rand() < 0.06) {
    const b = pick(beneficiaries.filter((x) => x.ownerId === OWNER && x.currency === 'DOP'));
    push(at(day), { amount: pick([500, 1200, 2500, 4000]), type: 'retiro', fromAccountId: 'acc-001', toAccountId: b.accountId, description: pick(['Almuerzo', 'Regalo', 'Cuota viaje', 'Préstamo']), channel: 'transferencia', counterparty: b.name });
  }
  if (rand() < 0.05) {
    push(at(day), { amount: money(20, 90), type: 'retiro', fromAccountId: 'acc-002', toAccountId: 'ext-amazon', description: 'Amazon.com', channel: 'compra', counterparty: 'Amazon' });
  }
}

// Extra profiles (appended after usr-001 so its data stays byte-identical).
const CLIENTS = ['Hotel Caribe Azul', 'Café Monteverde', 'Clínica Abreu', 'Ferretería Ochoa', 'Colegio Babeque'] as const;
const SAAS = [
  ['Adobe Creative Cloud', 'ext-adobe', 3900, 3900],
  ['Google Workspace', 'ext-google', 1450, 1450],
  ['Amazon Web Services', 'ext-aws', 2100, 5400],
  ['Office Depot', 'ext-officedepot', 800, 6200],
] as const;
for (let day = 180; day >= 0; day--) {
  const d0 = at(day);
  const lastDay = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
  // Estudio Creativo CM (empresa)
  if (rand() < 0.11) {
    const client = pick(CLIENTS);
    push(d0, { amount: money(18000, 95000), type: 'depósito', fromAccountId: 'ext-clientes', toAccountId: 'acc-004', description: `Factura ${client}`, channel: 'abono', counterparty: client });
  }
  if (d0.getDate() === lastDay) {
    push(at(day), { amount: 168000, type: 'retiro', fromAccountId: 'acc-004', toAccountId: 'ext-nomina', description: 'Nómina empleados', channel: 'transferencia', counterparty: 'Nómina Estudio CM' });
  }
  if (d0.getDate() === 1) {
    push(at(day), { amount: 45000, type: 'retiro', fromAccountId: 'acc-004', toAccountId: 'ext-alquiler', description: 'Alquiler oficina', channel: 'debito_automatico', counterparty: 'Inmobiliaria Naco' });
  }
  if (d0.getDate() === 10) {
    const b = pick(beneficiaries.filter((x) => x.ownerId === 'usr-002'));
    push(at(day), { amount: money(6000, 28000), type: 'retiro', fromAccountId: 'acc-004', toAccountId: b.accountId, description: pick(['Pago proveedor', 'Servicios de diseño', 'Impresión de catálogos']), channel: 'transferencia', counterparty: b.name });
  }
  if (rand() < 0.18) {
    const [name, id, lo, hi] = pick(SAAS);
    push(at(day), { amount: money(lo, hi), type: 'retiro', fromAccountId: 'acc-004', toAccountId: id, description: name, channel: 'compra', counterparty: name });
  }
  if (rand() < 0.035) {
    push(at(day), { amount: money(600, 2400), type: 'depósito', fromAccountId: 'ext-exterior', toAccountId: 'acc-005', description: 'Pago cliente Miami', channel: 'abono', counterparty: 'Brightline Studio LLC' });
  }
  // Mateo Martínez (cuenta infantil)
  if (d0.getDate() === 1) {
    push(at(day), { amount: 1500, type: 'depósito', fromAccountId: 'ext-mesada', toAccountId: 'acc-006', description: 'Mesada', channel: 'abono', counterparty: 'Depósito familiar' });
  }
  if (rand() < 0.03) {
    push(at(day), { amount: pick([500, 1000, 2000]), type: 'depósito', fromAccountId: 'ext-regalo', toAccountId: 'acc-006', description: pick(['Regalo abuela', 'Regalo de cumpleaños', 'Alcancía']), channel: 'abono', counterparty: 'Depósito en ventanilla' });
  }
  if (rand() < 0.05) {
    push(at(day), { amount: pick([200, 300, 500, 800]), type: 'retiro', fromAccountId: 'acc-006', toAccountId: 'ext-atm', description: 'Retiro cajero', channel: 'retiro_cajero', counterparty: 'Cajero FinBank' });
  }
}

tx.sort((a, b) => (a.date < b.date ? 1 : -1));
const dir = join(__dirname, '..', 'data');
const write = (name: string, value: unknown) => writeFileSync(join(dir, name), `${JSON.stringify(value, null, 2)}\n`);
write('profiles.json', profiles);
write('accounts.json', accounts);
write('cards.json', cards);
write('beneficiaries.json', beneficiaries);
write('transactions.json', tx);
console.log(`Generated ${tx.length} transactions`);
