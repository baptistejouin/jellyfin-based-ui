import axios from 'axios';

import { ServiceError } from '../../domain/errors';

export function toServiceError(error: unknown): ServiceError {
  if (error instanceof ServiceError) return error;
  if (axios.isAxiosError(error)) {
    if (!error.response) return new ServiceError('unreachable', { cause: error });
    if (error.response.status === 401) return new ServiceError('unauthorized', { cause: error });
  }
  return new ServiceError('unknown', { cause: error });
}

export async function call<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request();
  } catch (error) {
    throw toServiceError(error);
  }
}
