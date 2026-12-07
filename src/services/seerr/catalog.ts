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
  SeerrRequestId,
  SeerrSeasonAvailability,
  SeerrSeasonEpisodes,
  SeerrSeriesDetails,
} from './schemas';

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
