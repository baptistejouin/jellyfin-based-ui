import { query } from '@solidjs/router';

import { LibrarySort, SortOrder, type LibraryPage, type MediaKind } from '@/domain/media';
import { getItemsByIds, getLibraryIds, getSortedLibraryPage } from './queries';
import { seededShuffle } from '@/utils/shuffle';

export const LIBRARY_PAGE_SIZE = 60;

export function parseSort(value: string | undefined): LibrarySort {
  return LibrarySort.safeParse(value).data ?? 'name';
}

export function defaultOrder(sort: LibrarySort): SortOrder {
  return sort === 'name' ? 'asc' : 'desc';
}

export function parseOrder(value: string | undefined, sort: LibrarySort): SortOrder {
  return SortOrder.safeParse(value).data ?? defaultOrder(sort);
}

const getShuffledPage = query(
  async (kind: MediaKind, seed: number, page: number): Promise<LibraryPage> => {
    const ids = await getLibraryIds(kind);
    const start = page * LIBRARY_PAGE_SIZE;
    const slice = seededShuffle(ids, seed).slice(start, start + LIBRARY_PAGE_SIZE);
    return { items: await getItemsByIds(slice), total: ids.length };
  },
  'shuffled-library-page',
);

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

export function libraryPageKey(
  kind: MediaKind,
  sort: LibrarySort,
  order: SortOrder,
  seed: number,
  page: number,
): string {
  if (sort === 'random') return getShuffledPage.keyFor(kind, seed, page);
  return getSortedLibraryPage.keyFor(
    kind,
    sort,
    order,
    page * LIBRARY_PAGE_SIZE,
    LIBRARY_PAGE_SIZE,
  );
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
