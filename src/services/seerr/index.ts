import { ServiceError, ServiceErrorCode } from '@/domain/errors';
import type {
  CatalogPage,
  MediaDetails,
  MediaItem,
  MediaKind,
  PersonDetails,
} from '@/domain/media';
import type { CatalogEpisode, RequestAccount, SeasonAvailability } from '@/domain/request';
import * as api from './api';

function fromWire(error: unknown): ServiceError {
  if (error instanceof ServiceError) return error;
  const code = ServiceErrorCode.safeParse(error instanceof Error ? error.message : undefined);
  return new ServiceError(code.success ? code.data : 'unknown', { cause: error });
}

async function call<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request();
  } catch (error) {
    throw fromWire(error);
  }
}

export function getRequestAccount(token: string): Promise<RequestAccount> {
  return call(() => api.getRequestAccount(token));
}

export function searchCatalog(token: string, term: string, page: number): Promise<CatalogPage> {
  return call(() => api.searchCatalog(token, term, page));
}

export function getCatalogDetails(
  token: string,
  kind: MediaKind,
  tmdbId: string,
): Promise<MediaDetails> {
  return call(() => api.getCatalogDetails(token, kind, tmdbId));
}

export function getCatalogSeasons(token: string, tmdbId: string): Promise<SeasonAvailability[]> {
  return call(() => api.getCatalogSeasons(token, tmdbId));
}

export function requestMedia(
  token: string,
  kind: MediaKind,
  tmdbId: string,
  seasons: number[],
): Promise<void> {
  return call(() => api.requestMedia(token, kind, tmdbId, seasons));
}

export function getCatalogEpisodes(
  token: string,
  tmdbId: string,
  seasonNumber: number,
): Promise<CatalogEpisode[]> {
  return call(() => api.getCatalogEpisodes(token, tmdbId, seasonNumber));
}

export function getCatalogPerson(token: string, tmdbId: string): Promise<PersonDetails> {
  return call(() => api.getCatalogPerson(token, tmdbId));
}

export function getCatalogFilmography(token: string, tmdbId: string): Promise<MediaItem[]> {
  return call(() => api.getCatalogFilmography(token, tmdbId));
}
