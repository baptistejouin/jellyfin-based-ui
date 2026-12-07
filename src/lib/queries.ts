import { query } from '@solidjs/router';

import type { MediaKind } from '@/domain/media';
import * as jellyfin from '@/services/jellyfin';
import * as seerr from '@/services/seerr';
import { dailyPick } from './shuffle';

export const getCurrentUser = query(jellyfin.getCurrentUser, 'current-user');
export const getSortedLibraryPage = query(jellyfin.getLibraryPage, 'library-page');
export const getLibraryIds = query(jellyfin.getLibraryIds, 'library-ids');
export const getItemsByIds = query(jellyfin.getItemsByIds, 'items-by-ids');
export const getItemDetails = query(jellyfin.getItemDetails, 'item-details');
export const getPersonDetails = query(jellyfin.getPersonDetails, 'person-details');
export const getFilmography = query(jellyfin.getFilmography, 'filmography');
export const getSeasons = query(jellyfin.getSeasons, 'seasons');
export const getEpisodes = query(jellyfin.getEpisodes, 'episodes');
export const getNextEpisode = query(jellyfin.getNextEpisode, 'next-episode');
export const getLatestItems = query(jellyfin.getLatestItems, 'latest-items');
export const getContinueWatching = query(jellyfin.getContinueWatching, 'continue-watching');
export const getFavorites = query(jellyfin.getFavorites, 'favorites');
export const searchLibrary = query(jellyfin.searchLibrary, 'search-library');
export const getRequestAccount = query(
  async () => seerr.getRequestAccount(jellyfin.getAccessToken()),
  'request-account',
);
export const searchCatalog = query(
  async (term: string, page: number) => seerr.searchCatalog(jellyfin.getAccessToken(), term, page),
  'catalog-search',
);
export const getCatalogDetails = query(
  async (kind: MediaKind, tmdbId: string) =>
    seerr.getCatalogDetails(jellyfin.getAccessToken(), kind, tmdbId),
  'catalog-details',
);
export const getCatalogSeasons = query(
  async (tmdbId: string) => seerr.getCatalogSeasons(jellyfin.getAccessToken(), tmdbId),
  'catalog-seasons',
);
export const getCatalogEpisodes = query(
  async (tmdbId: string, seasonNumber: number) =>
    seerr.getCatalogEpisodes(jellyfin.getAccessToken(), tmdbId, seasonNumber),
  'catalog-episodes',
);
export const getCatalogPerson = query(
  async (tmdbId: string) => seerr.getCatalogPerson(jellyfin.getAccessToken(), tmdbId),
  'catalog-person',
);
export const getCatalogFilmography = query(
  async (tmdbId: string) => seerr.getCatalogFilmography(jellyfin.getAccessToken(), tmdbId),
  'catalog-filmography',
);
export const getFeaturedMovies = query(async () => {
  const candidates = await jellyfin.getFeaturedCandidates();
  return jellyfin.getFeaturedItems(dailyPick(candidates, 6));
}, 'featured-movies');
