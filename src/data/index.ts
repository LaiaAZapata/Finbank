import type { BankRepository } from '@/domain';
import { config } from './config';
import { HttpBankRepository } from './http/HttpBankRepository';
import { HttpClient } from './http/httpClient';
import { LocalBankRepository } from './local/LocalBankRepository';

export { AppError, errorCopy, toAppError } from './errors';

export type DataSource = 'http' | 'local';

export function createRepository(): { repository: BankRepository; source: DataSource } {
  if (config.apiUrl) {
    return { repository: new HttpBankRepository(new HttpClient({ baseUrl: config.apiUrl })), source: 'http' };
  }
  return { repository: new LocalBankRepository({ failureRate: config.failureRate }), source: 'local' };
}
