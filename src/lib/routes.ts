import type { MediaItem } from '../domain/media';

export function mediaHref(item: Pick<MediaItem, 'id' | 'kind'>): string {
  return item.kind === 'series' ? `/shows/${item.id}` : `/movies/${item.id}`;
}
