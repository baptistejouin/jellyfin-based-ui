export type ServiceErrorCode = 'invalid-credentials' | 'unauthorized' | 'unreachable' | 'unknown';

export class ServiceError extends Error {
  constructor(
    readonly code: ServiceErrorCode,
    options?: ErrorOptions,
  ) {
    super(code, options);
    this.name = 'ServiceError';
  }
}
