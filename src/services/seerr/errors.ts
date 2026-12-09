import { markSafeError } from '@solidjs/web';
import { ZodError } from 'zod';

import { ServiceError, type ServiceErrorCode } from '@/domain/errors';
import { serviceCall } from '@/services/errors';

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

const REQUEST_ERRORS: Partial<Record<number, ServiceErrorCode>> = {
  403: 'request-not-allowed',
  409: 'already-requested',
};

function errorCode(error: unknown): ServiceErrorCode {
  if (error instanceof ServiceError) return error.code;
  if (error instanceof ZodError) return 'unknown';
  if (error instanceof SeerrHttpError && error.path === '/request') {
    return REQUEST_ERRORS[error.status] ?? 'requests-unavailable';
  }
  return 'requests-unavailable';
}

export const guard = serviceCall((error) => {
  const code = errorCode(error);
  if (code !== 'unauthorized') console.error('[seerr]', error);
  return markSafeError(new ServiceError(code));
});
