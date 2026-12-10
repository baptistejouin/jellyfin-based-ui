import type { LibraryPage, LibrarySort, MediaKind, SortOrder } from '@/domain/media';
import { getItemsByIds, getLibraryIds, getSortedLibraryPage } from './queries';
import { parseOrder, parseSort } from './library-sort';
import { seededShuffle } from './shuffle';

export const LIBRARY_PAGE_SIZE = 60;

async function getShuffledPage(kind: MediaKind, seed: number, page: number): Promise<LibraryPage> {
  const ids = await getLibraryIds(kind);
  const start = page * LIBRARY_PAGE_SIZE;
  const slice = seededShuffle(ids, seed).slice(start, start + LIBRARY_PAGE_SIZE);
  return { items: await getItemsByIds(slice), total: ids.length };
}

export function getLibraryPage(
  kind: MediaKind,
  sort: LibrarySort,
  order: SortOrder,
  seed: number,
  page: number,
): Promise<LibraryPage> {
  if (sort === 'random') return getShuffledPage(kind, seed, page);
  return getSortedLibraryPage(kind, sort, order, page * LIBRARY_PAGE_SIZE, LIBRARY_PAGE_SIZE);
}

export function preloadLibraryPage(
  kind: MediaKind,
  query: Record<string, string | string[] | undefined>,
) {
  const value = (key: string) => {
    const raw = query[key];
    return Array.isArray(raw) ? raw[0] : raw;
  };
  const sort = parseSort(value('sort'));
  const seed = sort === 'random' ? Number(value('seed')) || 0 : 0;
  void getLibraryPage(kind, sort, parseOrder(value('order'), sort), seed, 0);
}
