import type { MediaItem, MediaSource, Person, WatchItem } from '@/domain/media';

function sourceQuery(source: MediaSource): string {
  return source === 'catalog' ? '?source=catalog' : '';
}

export function mediaHref(item: Pick<MediaItem, 'id' | 'kind' | 'source'>): string {
  const section = item.kind === 'series' ? 'shows' : 'movies';
  return `/${section}/${item.id}${sourceQuery(item.source)}`;
}

export function personHref(person: Pick<Person, 'id' | 'source'>): string {
  return `/people/${person.id}${sourceQuery(person.source)}`;
}

export function seriesHref(seriesId: string, seasonNumber?: number): string {
  const season = seasonNumber === undefined ? '' : `?season=${seasonNumber}`;
  return `/shows/${seriesId}${season}`;
}

export function playHref(item: { id: string }): string {
  return `/watch/${item.id}`;
}

export function detailHref(
  item: Pick<WatchItem, 'id' | 'kind' | 'seriesId' | 'seasonNumber'>,
): string {
  if (item.kind === 'movie') return `/movies/${item.id}`;
  if (!item.seriesId) return '/shows';
  return seriesHref(item.seriesId, item.seasonNumber);
}

export { dashboardUrl } from '@/services/jellyfin';
