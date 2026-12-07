import type { MediaItem, Person, WatchItem } from '@/domain/media';

export function mediaHref(item: Pick<MediaItem, 'id' | 'kind' | 'source'>): string {
  const section = item.kind === 'series' ? 'shows' : 'movies';
  const prefix = item.source === 'catalog' ? '/tmdb' : '';
  return `${prefix}/${section}/${item.id}`;
}

export function personHref(person: Pick<Person, 'id' | 'source'>): string {
  const prefix = person.source === 'catalog' ? '/tmdb' : '';
  return `${prefix}/people/${person.id}`;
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
