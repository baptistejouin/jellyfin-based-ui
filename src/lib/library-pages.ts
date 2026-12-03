import type { LibraryPage, LibrarySort, MediaKind, SortOrder } from '../domain/media';
import { getItemsByIds, getLibraryIds, getSortedLibraryPage } from './queries';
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
