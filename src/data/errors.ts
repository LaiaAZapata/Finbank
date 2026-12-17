import type { TransferErrorCode } from '@/domain';

export type AppErrorKind = 'network' | 'timeout' | 'not_found' | 'validation' | 'server' | 'parse';

/** Single error type the UI knows how to render. */
export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly status?: number;
  readonly code?: TransferErrorCode;

  constructor(kind: AppErrorKind, message: string, opts: { status?: number; code?: TransferErrorCode } = {}) {
    super(message);
    this.name = 'AppError';
    this.kind = kind;
    this.status = opts.status;
    this.code = opts.code;
  }

  get retryable(): boolean {
    return this.kind === 'network' || this.kind === 'timeout' || this.kind === 'server';
  }
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof Error) return new AppError('network', error.message);
  return new AppError('network', 'Algo salió mal');
}

/** Copy for each error kind, in the app's voice. */
export function errorCopy(error: unknown): { title: string; body: string } {
  const e = toAppError(error);
  switch (e.kind) {
    case 'network':
      return { title: 'Sin conexión', body: 'Revisa tu internet e inténtalo otra vez. Tu dinero está seguro.' };
    case 'timeout':
      return { title: 'Esto está tardando', body: 'El servidor no respondió a tiempo. Inténtalo de nuevo.' };
    case 'not_found':
      return { title: 'No lo encontramos', body: 'Puede que ya no exista o que el enlace esté mal.' };
    case 'validation':
      return { title: 'Revisa los datos', body: e.message };
    default:
      return { title: 'Algo salió mal', body: 'Tuvimos un problema de nuestro lado. Inténtalo en un momento.' };
  }
}
