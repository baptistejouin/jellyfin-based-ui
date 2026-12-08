'use server';

import { z } from 'zod';

import { ServiceError } from '@/domain/errors';
import {
  type CatalogPage,
  type MediaDetails,
  type MediaItem,
  MediaKind,
  type PersonDetails,
} from '@/domain/media';
import type { CatalogEpisode, RequestAccount, SeasonAvailability } from '@/domain/request';
import {
  createRequest,
  fetchCatalogDetails,
  fetchCatalogEpisodes,
  fetchCatalogFilmography,
  fetchCatalogPerson,
  fetchCatalogSeasons,
  fetchRecentRequests,
  fetchSearchPage,
} from './catalog';
import { seerrRequest } from './client';
import { guard } from './errors';
import { SeerrQuota, SeerrRequestPermissions, toRequestAccount } from './schemas';
import { asSeerrUser } from './users';

const PageNumber = z.number().int().min(1).max(500);
const SearchTerm = z.string().trim().min(1).max(200);
const TmdbId = z
  .string()
  .regex(/^\d{1,10}$/)
  .transform(Number);
const SeasonNumbers = z.array(z.number().int().min(1).max(1000)).max(200);

export async function getRequestAccount(token: string): Promise<RequestAccount> {
  return guard(() =>
    asSeerrUser(token, async (userId) => {
      const [permissions, quota] = await Promise.all([
        seerrRequest('/auth/me', SeerrRequestPermissions, { userId }),
        seerrRequest(`/user/${userId}/quota`, SeerrQuota, { userId }),
      ]);
      return toRequestAccount(permissions, quota);
    }),
  );
}

export async function searchCatalog(
  token: string,
  term: string,
  page: number,
): Promise<CatalogPage> {
  return guard(() =>
    asSeerrUser(token, (userId) =>
      fetchSearchPage(userId, SearchTerm.parse(term), PageNumber.parse(page)),
    ),
  );
}

export async function getCatalogDetails(
  token: string,
  kind: MediaKind,
  tmdbId: string,
): Promise<MediaDetails> {
  return guard(() =>
    asSeerrUser(token, (userId) =>
      fetchCatalogDetails(userId, MediaKind.parse(kind), TmdbId.parse(tmdbId)),
    ),
  );
}

export async function getCatalogSeasons(
  token: string,
  tmdbId: string,
): Promise<SeasonAvailability[]> {
  return guard(() =>
    asSeerrUser(token, (userId) => fetchCatalogSeasons(userId, TmdbId.parse(tmdbId))),
  );
}

export async function requestMedia(
  token: string,
  kind: MediaKind,
  tmdbId: string,
  seasons: number[],
): Promise<void> {
  await guard(() =>
    asSeerrUser(token, (userId) => {
      const mediaKind = MediaKind.parse(kind);
      const seasonNumbers = SeasonNumbers.parse(seasons);
      if (mediaKind === 'series' && seasonNumbers.length === 0) {
        throw new ServiceError('unknown');
      }
      return createRequest(userId, mediaKind, TmdbId.parse(tmdbId), seasonNumbers);
    }),
  );
}

export async function getCatalogEpisodes(
  token: string,
  tmdbId: string,
  seasonNumber: number,
): Promise<CatalogEpisode[]> {
  return guard(() =>
    asSeerrUser(token, (userId) =>
      fetchCatalogEpisodes(
        userId,
        TmdbId.parse(tmdbId),
        z.number().int().min(1).max(1000).parse(seasonNumber),
      ),
    ),
  );
}

export async function getCatalogPerson(token: string, tmdbId: string): Promise<PersonDetails> {
  return guard(() =>
    asSeerrUser(token, (userId) => fetchCatalogPerson(userId, TmdbId.parse(tmdbId))),
  );
}

export async function getCatalogFilmography(token: string, tmdbId: string): Promise<MediaItem[]> {
  return guard(() =>
    asSeerrUser(token, (userId) => fetchCatalogFilmography(userId, TmdbId.parse(tmdbId))),
  );
}

export async function getRecentRequests(token: string): Promise<MediaItem[]> {
  return guard(() => asSeerrUser(token, (userId) => fetchRecentRequests(userId)));
}
