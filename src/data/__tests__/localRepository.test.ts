import { makeRepository } from '@/test/render';
import { LocalBankRepository } from '../local/LocalBankRepository';

describe('LocalBankRepository', () => {
  it('lists every profile with its own accounts, cards and beneficiaries', async () => {
    const { repository } = makeRepository();
    const profiles = await repository.getProfiles();
    expect(profiles.map((p) => [p.id, p.kind])).toEqual([
      ['usr-001', 'personal'],
      ['usr-002', 'empresa'],
      ['usr-003', 'menor'],
    ]);
    expect((await repository.getAccounts('usr-002')).map((a) => a.id)).toEqual(['acc-004', 'acc-005']);
    expect((await repository.getCards('usr-002')).map((c) => c.last4)).toEqual(['7305']);
    expect(await repository.getAccounts('usr-003')).toHaveLength(1);
    expect(await repository.getCards('usr-003')).toEqual([]);
    expect((await repository.getBeneficiaries('usr-003'))[0]).toMatchObject({ accountId: 'acc-001' });
  });

  it('credits the parent account when the child transfers to "Mamá"', async () => {
    const { repository, bank } = makeRepository();
    const before = bank.data.accounts.find((a) => a.id === 'acc-001')!.balance;
    await repository.transfer({ fromAccountId: 'acc-006', toAccountId: 'acc-001', amount: 500, description: 'Para el cine' });
    expect(bank.data.accounts.find((a) => a.id === 'acc-001')!.balance).toBe(before + 500);
    expect(bank.data.accounts.find((a) => a.id === 'acc-006')!.balance).toBe(14920);
  });

  it('serves the main profile, its accounts, cards and beneficiaries', async () => {
    const { repository } = makeRepository();
    await expect(repository.getProfile('usr-001')).resolves.toMatchObject({ name: 'Claudia Martínez', email: expect.stringContaining('@') });
    expect(await repository.getAccounts('usr-001')).toHaveLength(3);
    expect((await repository.getCards('usr-001'))[0]).toMatchObject({ last4: '4821', accountId: 'acc-003' });
    expect(await repository.getBeneficiaries('usr-001')).toHaveLength(3);
    await expect(repository.getProfile('nobody')).rejects.toMatchObject({ kind: 'not_found' });
  });

  it('returns copies so callers cannot mutate the store', async () => {
    const { repository } = makeRepository();
    const [first] = await repository.getAccounts('usr-001');
    first!.balance = 0;
    expect((await repository.getAccounts('usr-001'))[0]!.balance).not.toBe(0);
  });

  it('paginates searches with 20 items per page by default', async () => {
    const { repository } = makeRepository();
    const page = await repository.searchTransactions({ accountId: 'acc-003' });
    expect(page.items).toHaveLength(20);
    expect(page.hasMore).toBe(true);
    expect(page.total).toBeGreaterThan(20);
  });

  it('simulates network failures on reads but never on transfers', async () => {
    const repo = new LocalBankRepository({ latency: [0, 0], failureRate: 1 });
    await expect(repo.getAccounts('usr-001')).rejects.toMatchObject({ kind: 'network' });
    await expect(repo.transfer({ fromAccountId: 'acc-001', toAccountId: 'ext-luis', amount: 10, description: '' })).resolves.toMatchObject({ amount: 10 });
  });

  it('waits for the simulated latency', async () => {
    jest.useFakeTimers();
    const repo = new LocalBankRepository({ latency: [500, 500], random: () => 0.5 });
    let done = false;
    const p = repo.getAccounts('usr-001').then(() => (done = true));
    await Promise.resolve();
    expect(done).toBe(false);
    jest.advanceTimersByTime(500);
    await p;
    expect(done).toBe(true);
    jest.useRealTimers();
  });
});
