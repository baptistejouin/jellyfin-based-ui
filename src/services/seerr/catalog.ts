import type { CatalogPage } from '@/domain/media';
import type { DiscoverList } from '@/domain/request';
import { seerrRequest } from './client';
import { SeerrCatalogPage } from './schemas';

const DISCOVER_PATHS: Record<DiscoverList, string> = {
  trending: '/discover/trending',
  'popular-movies': '/discover/movies',
  'popular-shows': '/discover/tv',
  'upcoming-movies': '/discover/movies/upcoming',
  'upcoming-shows': '/discover/tv/upcoming',
};

export function encodeQuery(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

export function fetchDiscoverPage(
  userId: number,
  list: DiscoverList,
  page: number,
): Promise<CatalogPage> {
  return seerrRequest(`${DISCOVER_PATHS[list]}?page=${page}`, SeerrCatalogPage, { userId });
}

export function fetchSearchPage(userId: number, term: string, page: number): Promise<CatalogPage> {
  return seerrRequest(`/search?query=${encodeQuery(term)}&page=${page}`, SeerrCatalogPage, {
    userId,
  });
}
