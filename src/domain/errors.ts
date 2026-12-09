import { z } from 'zod';

export const ServiceErrorCode = z.enum([
  'invalid-credentials',
  'unauthorized',
  'unreachable',
  'playback-unavailable',
  'requests-unavailable',
  'request-not-allowed',
  'already-requested',
  'unknown',
]);
export type ServiceErrorCode = z.output<typeof ServiceErrorCode>;

export class ServiceError extends Error {
  constructor(
    readonly code: ServiceErrorCode,
    options?: ErrorOptions,
  ) {
    super(code, options);
    this.name = 'ServiceError';
  }
}
