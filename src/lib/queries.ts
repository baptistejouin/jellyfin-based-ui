import { query } from '@solidjs/router';

import * as jellyfin from '../services/jellyfin';
import type { LibrarySort, MediaItem, MediaKind, SortOrder } from '../domain/media';
import { dailyPick, seededShuffle } from './shuffle';

const getSortedLibrary = query(jellyfin.getLibraryItems, 'library-items');

export function getLibraryItems(
  kind: MediaKind,
  sort: LibrarySort,
  order: SortOrder,
  seed: number,
): Promise<MediaItem[]> {
  return sort === 'random'
    ? getSortedLibrary(kind, 'name', 'asc').then((items) => seededShuffle(items, seed))
    : getSortedLibrary(kind, sort, order);
}

export const getItemDetails = query(jellyfin.getItemDetails, 'item-details');
export const getPersonDetails = query(jellyfin.getPersonDetails, 'person-details');
export const getFilmography = query(jellyfin.getFilmography, 'filmography');
export const getSeasons = query(jellyfin.getSeasons, 'seasons');
export const getEpisodes = query(jellyfin.getEpisodes, 'episodes');
export const getLatestItems = query(jellyfin.getLatestItems, 'latest-items');
export const getContinueWatching = query(jellyfin.getContinueWatching, 'continue-watching');
export const getFavorites = query(jellyfin.getFavorites, 'favorites');
export const searchLibrary = query(jellyfin.searchLibrary, 'search-library');
export const getFeaturedMovies = query(async () => {
  const candidates = await jellyfin.getFeaturedCandidates();
  return jellyfin.getFeaturedItems(dailyPick(candidates, 6));
}, 'featured-movies');
