import { ServiceError, ServiceErrorCode } from '@/domain/errors';
import type { CatalogPage } from '@/domain/media';
import type { DiscoverList, RequestAccount } from '@/domain/request';
import * as api from './api';

function fromWire(error: unknown): ServiceError {
  if (error instanceof ServiceError) return error;
  const code = ServiceErrorCode.safeParse(error instanceof Error ? error.message : undefined);
  return new ServiceError(code.success ? code.data : 'unknown', { cause: error });
}

async function call<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request();
  } catch (error) {
    throw fromWire(error);
  }
}

export function getRequestAccount(token: string): Promise<RequestAccount> {
  return call(() => api.getRequestAccount(token));
}

export function getDiscoverPage(
  token: string,
  list: DiscoverList,
  page: number,
): Promise<CatalogPage> {
  return call(() => api.getDiscoverPage(token, list, page));
}

export function searchCatalog(token: string, term: string, page: number): Promise<CatalogPage> {
  return call(() => api.searchCatalog(token, term, page));
}
