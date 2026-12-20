import { query } from '@solidjs/router';

import * as jellyfin from '@/services/jellyfin';
import * as seerr from '@/services/seerr';

export const getCurrentUser = query(jellyfin.getCurrentUser, 'current-user');

export const getSortedLibraryPage = query(jellyfin.getLibraryPage, 'library-page');
export const getLibraryIds = query(jellyfin.getLibraryIds, 'library-ids');
export const getItemsByIds = query(jellyfin.getItemsByIds, 'items-by-ids');
export const getFavorites = query(jellyfin.getFavorites, 'favorites');
export const searchLibrary = query(jellyfin.searchLibrary, 'search-library');
export const getLibraryTitlesWith = query(jellyfin.getLibraryTitlesWith, 'library-titles-with');

export const getItemDetails = query(jellyfin.getItemDetails, 'item-details');
export const getPersonTmdbId = query(jellyfin.getPersonTmdbId, 'person-tmdb-id');
export const getSeasons = query(jellyfin.getSeasons, 'seasons');
export const getEpisodes = query(jellyfin.getEpisodes, 'episodes');
export const getNextUp = query(jellyfin.getNextUp, 'next-up');
export const getEpisodeAfter = query(jellyfin.getEpisodeAfter, 'episode-after');

export const getLatestItems = query(jellyfin.getLatestItems, 'latest-items');
export const getContinueWatching = query(jellyfin.getContinueWatching, 'continue-watching');
export const getDismissedShows = query(jellyfin.getDismissedShows, 'dismissed-shows');
export const getMovieRecommendations = query(
  jellyfin.getMovieRecommendations,
  'movie-recommendations',
);
export const getFeaturedCandidates = query(jellyfin.getFeaturedCandidates, 'featured-candidates');
export const getFeaturedItems = query(jellyfin.getFeaturedItems, 'featured-items');

export const getRequestAccount = query(seerr.getRequestAccount, 'request-account');
export const getRecentRequests = query(seerr.getRecentRequests, 'recent-requests');
export const searchCatalog = query(seerr.searchCatalog, 'catalog-search');
export const getCatalogDetails = query(seerr.getCatalogDetails, 'catalog-details');
export const getCatalogSeasons = query(seerr.getCatalogSeasons, 'catalog-seasons');
export const getCatalogEpisodes = query(seerr.getCatalogEpisodes, 'catalog-episodes');
export const getCatalogPerson = query(seerr.getCatalogPerson, 'catalog-person');
export const getCatalogFilmography = query(seerr.getCatalogFilmography, 'catalog-filmography');
