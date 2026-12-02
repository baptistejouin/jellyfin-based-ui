import type { MediaItem, WatchItem } from '../domain/media';

export function mediaHref(item: Pick<MediaItem, 'id' | 'kind'>): string {
  return item.kind === 'series' ? `/shows/${item.id}` : `/movies/${item.id}`;
}

export function playHref(item: { id: string }): string {
  return `/watch/${item.id}`;
}

export function detailHref(
  item: Pick<WatchItem, 'id' | 'kind' | 'seriesId' | 'seasonNumber'>,
): string {
  if (item.kind === 'movie') return `/movies/${item.id}`;
  if (!item.seriesId) return '/shows';
  const season = item.seasonNumber === undefined ? '' : `?season=${item.seasonNumber}`;
  return `/shows/${item.seriesId}${season}`;
}
