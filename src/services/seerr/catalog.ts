import type { CatalogPage } from '@/domain/media';
import { seerrRequest } from './client';
import { SeerrCatalogPage } from './schemas';

export function encodeQuery(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

export function fetchSearchPage(userId: number, term: string, page: number): Promise<CatalogPage> {
  return seerrRequest(`/search?query=${encodeQuery(term)}&page=${page}`, SeerrCatalogPage, {
    userId,
  });
}
