import { AppError } from '../errors';

export interface HttpResponse<T> {
  data: T;
  headers: Headers;
}

export interface HttpClientOptions {
  baseUrl: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

/** Thin fetch wrapper: base URL, timeout, JSON and mapping failures to AppError. */
export class HttpClient {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor({ baseUrl, timeoutMs = 10_000, fetchImpl }: HttpClientOptions) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.timeoutMs = timeoutMs;
    this.fetchImpl = fetchImpl ?? ((...args) => fetch(...args));
  }

  get<T>(path: string, params?: Record<string, string | number | undefined>): Promise<HttpResponse<T>> {
    const qs = params
      ? Object.entries(params)
          .filter(([, v]) => v !== undefined && v !== '')
          .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
          .join('&')
      : '';
    return this.request<T>(`${path}${qs ? `?${qs}` : ''}`, { method: 'GET' });
  }

  post<T>(path: string, body: unknown): Promise<HttpResponse<T>> {
    return this.request<T>(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  private async request<T>(path: string, init: RequestInit): Promise<HttpResponse<T>> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    let res: Response;
    try {
      res = await this.fetchImpl(`${this.baseUrl}${path}`, { ...init, signal: controller.signal });
    } catch (error) {
      const aborted = error instanceof Error && error.name === 'AbortError';
      throw new AppError(aborted ? 'timeout' : 'network', aborted ? 'Tiempo de espera agotado' : 'No se pudo conectar');
    } finally {
      clearTimeout(timer);
    }

    let payload: unknown = null;
    const text = await res.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        throw new AppError('parse', 'Respuesta inválida del servidor', { status: res.status });
      }
    }

    if (!res.ok) {
      const body = (payload ?? {}) as { message?: string; code?: string };
      if (res.status === 404) throw new AppError('not_found', body.message ?? 'No encontrado', { status: 404 });
      if (res.status === 400 || res.status === 422) {
        throw new AppError('validation', body.message ?? 'Datos inválidos', {
          status: res.status,
          code: body.code as AppError['code'],
        });
      }
      throw new AppError('server', body.message ?? `Error ${res.status}`, { status: res.status });
    }
    return { data: payload as T, headers: res.headers };
  }
}
