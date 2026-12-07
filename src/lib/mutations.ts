import type { MediaKind } from '@/domain/media';
import * as jellyfin from '@/services/jellyfin';
import * as seerr from '@/services/seerr';

export { refreshLibrary, setFavorite, setPlayed } from '@/services/jellyfin';

export function requestMedia(kind: MediaKind, tmdbId: string, seasons: number[] = []) {
  return seerr.requestMedia(jellyfin.getAccessToken(), kind, tmdbId, seasons);
}
