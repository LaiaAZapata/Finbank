import { AppError, errorCopy, toAppError } from '../errors';
import { HttpBankRepository } from '../http/HttpBankRepository';
import { HttpClient } from '../http/httpClient';

function response(status: number, body: unknown) {
  return Promise.resolve(new Response(body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body), { status }));
}

describe('HttpClient', () => {
  it('builds query strings, skipping empty params', async () => {
    const fetchImpl = jest.fn(() => response(200, { ok: true }));
    const http = new HttpClient({ baseUrl: 'http://api/', fetchImpl: fetchImpl as unknown as typeof fetch });
    await http.get('/x', { a: 'b c', empty: '', none: undefined, n: 2 });
    expect(fetchImpl).toHaveBeenCalledWith('http://api/x?a=b%20c&n=2', expect.objectContaining({ method: 'GET' }));
  });

  it.each([
    [404, { message: 'nope' }, 'not_found'],
    [422, { message: 'Saldo', code: 'INSUFFICIENT_FUNDS' }, 'validation'],
    [503, {}, 'server'],
  ])('maps HTTP %i to %s', async (status, body, kind) => {
    const http = new HttpClient({ baseUrl: 'http://api', fetchImpl: (() => response(status, body)) as unknown as typeof fetch });
    await expect(http.get('/x')).rejects.toMatchObject({ kind, status });
  });

  it('keeps the validation code from the server', async () => {
    const http = new HttpClient({ baseUrl: 'http://api', fetchImpl: (() => response(422, { message: 'm', code: 'LIMIT_EXCEEDED' })) as unknown as typeof fetch });
    await expect(http.post('/transfers', {})).rejects.toMatchObject({ code: 'LIMIT_EXCEEDED' });
  });

  it('maps network failures and invalid JSON', async () => {
    const offline = new HttpClient({ baseUrl: 'http://api', fetchImpl: (() => Promise.reject(new TypeError('Network request failed'))) as unknown as typeof fetch });
    await expect(offline.get('/x')).rejects.toMatchObject({ kind: 'network' });
    const garbage = new HttpClient({ baseUrl: 'http://api', fetchImpl: (() => response(200, '<html>')) as unknown as typeof fetch });
    await expect(garbage.get('/x')).rejects.toMatchObject({ kind: 'parse' });
  });

  it('times out slow requests', async () => {
    jest.useFakeTimers();
    const fetchImpl = (_url: string, init: RequestInit) =>
      new Promise<Response>((_, reject) => {
        init.signal?.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
      });
    const http = new HttpClient({ baseUrl: 'http://api', timeoutMs: 50, fetchImpl: fetchImpl as unknown as typeof fetch });
    const promise = http.get('/slow');
    jest.advanceTimersByTime(60);
    await expect(promise).rejects.toMatchObject({ kind: 'timeout' });
    jest.useRealTimers();
  });
});

describe('HttpBankRepository', () => {
  const profile = { id: 'usr-001', name: 'Claudia', email: 'c@finbank.do', avatar: '' };

  it('validates responses with Zod', async () => {
    const repo = new HttpBankRepository(new HttpClient({ baseUrl: 'http://api', fetchImpl: (() => response(200, profile)) as unknown as typeof fetch }));
    await expect(repo.getProfile('usr-001')).resolves.toEqual(profile);
    const bad = new HttpBankRepository(new HttpClient({ baseUrl: 'http://api', fetchImpl: (() => response(200, { ...profile, email: 'not-an-email' })) as unknown as typeof fetch }));
    await expect(bad.getProfile('usr-001')).rejects.toMatchObject({ kind: 'parse' });
  });

  it('lists the profiles from /profiles', async () => {
    const fetchImpl = jest.fn(() => response(200, [profile, { ...profile, id: 'usr-002', kind: 'empresa' }]));
    const repo = new HttpBankRepository(new HttpClient({ baseUrl: 'http://api', fetchImpl: fetchImpl as unknown as typeof fetch }));
    expect((await repo.getProfiles()).map((p) => p.id)).toEqual(['usr-001', 'usr-002']);
    expect((fetchImpl.mock.calls[0] as unknown as [string])[0]).toBe('http://api/profiles');
  });

  it('sends search filters to the custom search route', async () => {
    const fetchImpl = jest.fn(() => response(200, { items: [], page: 1, pageSize: 20, total: 0, hasMore: false }));
    const repo = new HttpBankRepository(new HttpClient({ baseUrl: 'http://api', fetchImpl: fetchImpl as unknown as typeof fetch }));
    await repo.searchTransactions({ accountId: 'acc-1', query: 'uber', direction: 'out', minAmount: 5, page: 2 });
    expect((fetchImpl.mock.calls[0] as unknown as [string])[0]).toBe('http://api/transactions/search?accountId=acc-1&q=uber&direction=out&minAmount=5&page=2');
  });

  it('filters cards to the owner accounts', async () => {
    const fetchImpl = jest.fn((url: string) =>
      url.includes('/accounts')
        ? response(200, [{ id: 'acc-1', balance: 1, currency: 'DOP', type: 'ahorros', ownerId: 'u' }])
        : response(200, [
            { id: 'c1', accountId: 'acc-1', last4: '1111', holder: 'A', network: 'visa', expiry: '01/30', creditLimit: 1 },
            { id: 'c2', accountId: 'acc-x', last4: '2222', holder: 'B', network: 'visa', expiry: '01/30', creditLimit: 1 },
          ]),
    );
    const repo = new HttpBankRepository(new HttpClient({ baseUrl: 'http://api', fetchImpl: fetchImpl as unknown as typeof fetch }));
    expect((await repo.getCards('u')).map((c) => c.id)).toEqual(['c1']);
  });
});

describe('errors', () => {
  it('normalises unknown errors and gives friendly copy', () => {
    expect(toAppError('boom')).toBeInstanceOf(AppError);
    expect(toAppError(new Error('x')).kind).toBe('network');
    expect(errorCopy(new AppError('network', 'x')).title).toBe('Sin conexión');
    expect(errorCopy(new AppError('validation', 'Saldo insuficiente')).body).toBe('Saldo insuficiente');
    expect(new AppError('server', 'x').retryable).toBe(true);
    expect(new AppError('validation', 'x').retryable).toBe(false);
  });
});
