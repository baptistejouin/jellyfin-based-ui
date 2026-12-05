import { markSafeError } from '@solidjs/web';
import { ZodError } from 'zod';

import { ServiceError, type ServiceErrorCode } from '@/domain/errors';

export class SeerrHttpError extends Error {
  constructor(
    readonly status: number,
    readonly path: string,
  ) {
    super(`Seerr responded ${status} to ${path}`);
    this.name = 'SeerrHttpError';
  }
}

export function isSeerrStatus(error: unknown, status: number): boolean {
  return error instanceof SeerrHttpError && error.status === status;
}

function errorCode(error: unknown): ServiceErrorCode {
  if (error instanceof ServiceError) return error.code;
  if (error instanceof ZodError) return 'unknown';
  return 'requests-unavailable';
}

export async function guard<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    const code = errorCode(error);
    if (code !== 'unauthorized') console.error('[seerr]', error);
    throw markSafeError(new ServiceError(code));
  }
}
