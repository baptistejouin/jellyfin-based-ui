import type {
  CatalogPage,
  MediaDetails,
  MediaItem,
  MediaKind,
  PersonDetails,
} from '@/domain/media';
import type { CatalogEpisode, SeasonAvailability } from '@/domain/request';
import { seerrRequest } from './client';
import {
  SeerrCatalogPage,
  SeerrFilmography,
  SeerrMovieDetails,
  SeerrPersonDetails,
  SeerrRequestedMovie,
  SeerrRequestedSeries,
  SeerrRequestId,
  SeerrSeasonAvailability,
  SeerrSeasonEpisodes,
  SeerrSeriesDetails,
  SeerrRequests,
} from './schemas';
import { RECENT_REQUESTS } from './constants';

export function encodeQuery(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

export function fetchSearchPage(userId: number, term: string, page: number): Promise<CatalogPage> {
  return seerrRequest(`/search?query=${encodeQuery(term)}&page=${page}`, SeerrCatalogPage, {
    userId,
  });
}

export function fetchCatalogDetails(
  userId: number,
  kind: MediaKind,
  tmdbId: number,
): Promise<MediaDetails> {
  if (kind === 'series') return seerrRequest(`/tv/${tmdbId}`, SeerrSeriesDetails, { userId });
  return seerrRequest(`/movie/${tmdbId}`, SeerrMovieDetails, { userId });
}

export function fetchCatalogSeasons(userId: number, tmdbId: number): Promise<SeasonAvailability[]> {
  return seerrRequest(`/tv/${tmdbId}`, SeerrSeasonAvailability, { userId });
}

export function createRequest(
  userId: number,
  kind: MediaKind,
  tmdbId: number,
  seasons: number[],
): Promise<number> {
  const body =
    kind === 'series'
      ? { mediaType: 'tv', mediaId: tmdbId, seasons }
      : { mediaType: 'movie', mediaId: tmdbId };
  return seerrRequest('/request', SeerrRequestId, { method: 'POST', body, userId });
}

export function fetchCatalogEpisodes(
  userId: number,
  tmdbId: number,
  seasonNumber: number,
): Promise<CatalogEpisode[]> {
  return seerrRequest(`/tv/${tmdbId}/season/${seasonNumber}`, SeerrSeasonEpisodes, { userId });
}

export function fetchCatalogPerson(userId: number, tmdbId: number): Promise<PersonDetails> {
  return seerrRequest(`/person/${tmdbId}`, SeerrPersonDetails, { userId });
}

export function fetchCatalogFilmography(userId: number, tmdbId: number): Promise<MediaItem[]> {
  return seerrRequest(`/person/${tmdbId}/combined_credits`, SeerrFilmography, { userId });
}

export async function fetchRecentRequests(userId: number): Promise<MediaItem[]> {
  const requested = await seerrRequest(
    `/request?take=${RECENT_REQUESTS * 2}&skip=0&sort=added`,
    SeerrRequests,
  );
  const titles = await Promise.allSettled(
    requested.slice(0, RECENT_REQUESTS).map(async ({ kind, tmdbId, requestedBy, requestedAt }) => {
      const item = await (kind === 'series'
        ? seerrRequest(`/tv/${tmdbId}`, SeerrRequestedSeries, { userId })
        : seerrRequest(`/movie/${tmdbId}`, SeerrRequestedMovie, { userId }));
      return item.request
        ? { ...item, request: { ...item.request, requestedBy, requestedAt } }
        : item;
    }),
  );
  return titles.flatMap((title) => (title.status === 'fulfilled' ? [title.value] : []));
}
