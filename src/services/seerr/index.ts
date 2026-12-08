import { ServiceError, ServiceErrorCode } from '@/domain/errors';
import type {
  CatalogPage,
  MediaDetails,
  MediaItem,
  MediaKind,
  PersonDetails,
} from '@/domain/media';
import type { CatalogEpisode, RequestAccount, SeasonAvailability } from '@/domain/request';
import { getAccessToken } from '@/services/jellyfin';
import { serviceCall } from '@/services/errors';
import * as api from './api';

function fromWire(error: unknown): ServiceError {
  if (error instanceof ServiceError) return error;
  const code = ServiceErrorCode.safeParse(error instanceof Error ? error.message : undefined);
  return new ServiceError(code.success ? code.data : 'unknown', { cause: error });
}

const wireCall = serviceCall(fromWire);

function call<T>(request: (token: string) => Promise<T>): Promise<T> {
  return wireCall(() => request(getAccessToken()));
}

export function getRequestAccount(): Promise<RequestAccount> {
  return call((token) => api.getRequestAccount(token));
}

export function requestMedia(kind: MediaKind, tmdbId: string, seasons: number[]): Promise<void> {
  return call((token) => api.requestMedia(token, kind, tmdbId, seasons));
}

export function searchCatalog(term: string, page: number): Promise<CatalogPage> {
  return call((token) => api.searchCatalog(token, term, page));
}

export function getCatalogDetails(kind: MediaKind, tmdbId: string): Promise<MediaDetails> {
  return call((token) => api.getCatalogDetails(token, kind, tmdbId));
}

export function getCatalogSeasons(tmdbId: string): Promise<SeasonAvailability[]> {
  return call((token) => api.getCatalogSeasons(token, tmdbId));
}

export function getCatalogEpisodes(
  tmdbId: string,
  seasonNumber: number,
): Promise<CatalogEpisode[]> {
  return call((token) => api.getCatalogEpisodes(token, tmdbId, seasonNumber));
}

export function getCatalogPerson(tmdbId: string): Promise<PersonDetails> {
  return call((token) => api.getCatalogPerson(token, tmdbId));
}

export function getCatalogFilmography(tmdbId: string): Promise<MediaItem[]> {
  return call((token) => api.getCatalogFilmography(token, tmdbId));
}

export function getRecentRequests(): Promise<MediaItem[]> {
  return call((token) => api.getRecentRequests(token));
}
