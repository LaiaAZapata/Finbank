/**
 * FinBank mock API (Option A of the spec): JSON Server + two custom routes that reuse the
 * app's own domain logic, so filters, pagination and transfer rules match the app exactly.
 *
 *   GET  /profiles, /profiles/:id, /accounts?ownerId=, /cards, /beneficiaries?ownerId=, /transactions/:id
 *   GET  /transactions/search?accountId=&q=&direction=&type=&dateFrom=&dateTo=&minAmount=&maxAmount=&page=&pageSize=
 *   POST /transfers { fromAccountId, toAccountId, amount, description }
 *
 * Env: PORT (3001), DELAY ms (400), FAIL_RATE 0-1 (0) for random 503s on reads.
 */
import jsonServer from 'json-server';
import { AppError } from '../src/data/errors';
import { MockBank, parseSearchParams } from '../src/data/local/mockBank';
import { createMockDb, type MockDb } from '../src/data/mocks';

const PORT = Number(process.env.PORT ?? 3001);
const DELAY = Number(process.env.DELAY ?? 400);
const FAIL_RATE = Number(process.env.FAIL_RATE ?? 0);

const server = jsonServer.create();
const router = jsonServer.router(createMockDb() as unknown as object);
const bank = new MockBank(router.db.getState() as MockDb);

server.use(jsonServer.defaults({ logger: true, noCors: false }));
server.use(jsonServer.bodyParser);

server.use((req, res, next) => {
  setTimeout(() => {
    if (req.method === 'GET' && FAIL_RATE > 0 && Math.random() < FAIL_RATE) {
      res.status(503).json({ message: 'Servicio no disponible (simulado)' });
      return;
    }
    next();
  }, DELAY);
});

function sendError(res: { status: (n: number) => { json: (b: unknown) => void } }, error: unknown) {
  if (error instanceof AppError) {
    res.status(error.status ?? 500).json({ message: error.message, code: error.code });
    return;
  }
  res.status(500).json({ message: 'Error interno' });
}

server.get('/transactions/search', (req, res) => {
  try {
    const params = req.query as Record<string, unknown>;
    if (typeof params.accountIds === 'string') {
      const items = bank.forAccounts(params.accountIds.split(',').filter(Boolean));
      res.json({ items, page: 1, pageSize: items.length, total: items.length, hasMore: false });
      return;
    }
    const query = parseSearchParams(params);
    if (!query.accountId) {
      res.status(400).json({ message: 'accountId es requerido' });
      return;
    }
    res.json(bank.search(query));
  } catch (error) {
    sendError(res, error);
  }
});

server.post('/transfers', (req, res) => {
  try {
    const { fromAccountId, toAccountId, amount, description } = (req.body ?? {}) as Record<string, unknown>;
    const tx = bank.transfer({
      fromAccountId: String(fromAccountId ?? ''),
      toAccountId: String(toAccountId ?? ''),
      amount: Number(amount),
      description: String(description ?? ''),
    });
    res.status(201).json(tx);
  } catch (error) {
    sendError(res, error);
  }
});

server.use(router);

server.listen(PORT, () => {
  console.log(`FinBank mock API on http://localhost:${PORT} (delay ${DELAY}ms, fail rate ${FAIL_RATE})`);
});
