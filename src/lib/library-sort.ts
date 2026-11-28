import { LibrarySort, SortOrder } from '../domain/media';

export function parseSort(value: string | undefined): LibrarySort {
  return LibrarySort.safeParse(value).data ?? 'name';
}

export function defaultOrder(sort: LibrarySort): SortOrder {
  return sort === 'name' ? 'asc' : 'desc';
}

export function parseOrder(value: string | undefined, sort: LibrarySort): SortOrder {
  return SortOrder.safeParse(value).data ?? defaultOrder(sort);
}
