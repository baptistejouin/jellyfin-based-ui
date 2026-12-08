import type { ServiceError } from '@/domain/errors';

export function serviceCall(toServiceError: (error: unknown) => ServiceError) {
  return async <T>(request: () => Promise<T>): Promise<T> => {
    try {
      return await request();
    } catch (error) {
      throw toServiceError(error);
    }
  };
}
