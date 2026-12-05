import { z } from 'zod';

import type { CatalogPage, MediaItem, MediaKind } from '@/domain/media';
import type {
  RequestAccount,
  RequestState,
  RequestStatus,
  SeasonAvailability,
} from '@/domain/request';

const Permission = {
  ADMIN: 2,
  REQUEST: 32,
  AUTO_APPROVE: 128,
  AUTO_APPROVE_MOVIE: 256,
  AUTO_APPROVE_TV: 512,
  REQUEST_MOVIE: 262144,
  REQUEST_TV: 524288,
} as const;

export const SeerrUserId = z
  .object({ id: z.number().int().positive() })
  .transform((user) => user.id);

export const SeerrUserIds = z.array(SeerrUserId);

export const SeerrAccount = z
  .object({ permissions: z.number().int() })
  .transform(({ permissions }): RequestAccount => {
    const has = (flag: number) => (permissions & (flag | Permission.ADMIN)) !== 0;
    return {
      canRequestMovies: has(Permission.REQUEST) || has(Permission.REQUEST_MOVIE),
      canRequestSeries: has(Permission.REQUEST) || has(Permission.REQUEST_TV),
      autoApproveMovies: has(Permission.AUTO_APPROVE) || has(Permission.AUTO_APPROVE_MOVIE),
      autoApproveSeries: has(Permission.AUTO_APPROVE) || has(Permission.AUTO_APPROVE_TV),
    };
  });

const MEDIA_STATES: Record<number, RequestState> = {
  1: 'requestable',
  2: 'processing',
  3: 'processing',
  4: 'partial',
  5: 'available',
  6: 'blocked',
  7: 'requestable',
};

const REQUEST_FAILED = 4;

const TMDB_IMAGES = 'https://image.tmdb.org/t/p';

const SeerrMediaInfo = z.object({
  status: z.number().int(),
  jellyfinMediaId: z.string().nullish(),
  requests: z.array(z.object({ id: z.number().int(), status: z.number().int() })).nullish(),
  seasons: z
    .array(z.object({ seasonNumber: z.number().int(), status: z.number().int() }))
    .nullish(),
});
type SeerrMediaInfo = z.infer<typeof SeerrMediaInfo>;

function mediaState(status: number | undefined): RequestState {
  return (status !== undefined && MEDIA_STATES[status]) || 'requestable';
}

function latestRequestFailed(requests: SeerrMediaInfo['requests']): boolean {
  if (!requests?.length) return false;
  const latest = requests.reduce((last, request) => (request.id > last.id ? request : last));
  return latest.status === REQUEST_FAILED;
}

export function requestStatus(info: SeerrMediaInfo | null | undefined): RequestStatus {
  const state = mediaState(info?.status);
  if (state === 'available' || state === 'partial') {
    return { state, libraryId: info?.jellyfinMediaId ?? undefined };
  }
  if (latestRequestFailed(info?.requests)) return { state: 'failed' };
  return { state };
}

function tmdbImage(path: string | null | undefined, size: string): string | undefined {
  return path ? `${TMDB_IMAGES}/${size}${path}` : undefined;
}

function yearOf(date: string | null | undefined): number | undefined {
  const year = Number.parseInt(date?.slice(0, 4) ?? '', 10);
  return Number.isNaN(year) ? undefined : year;
}

const SeerrResultBase = z.object({
  id: z.number().int().positive(),
  posterPath: z.string().nullish(),
  backdropPath: z.string().nullish(),
  mediaInfo: SeerrMediaInfo.nullish(),
});
type SeerrResultBase = z.infer<typeof SeerrResultBase>;

function catalogItem(
  kind: MediaKind,
  result: SeerrResultBase,
  title: string,
  date: string | null | undefined,
): MediaItem {
  return {
    id: String(result.id),
    source: 'catalog',
    kind,
    title,
    year: yearOf(date),
    posterUrl: tmdbImage(result.posterPath, 'w500'),
    backdropUrl: tmdbImage(result.backdropPath, 'w780'),
    played: false,
    request: requestStatus(result.mediaInfo),
  };
}

const SeerrMovieResult = SeerrResultBase.extend({
  mediaType: z.literal('movie'),
  title: z.string(),
  releaseDate: z.string().nullish(),
}).transform((movie) => catalogItem('movie', movie, movie.title, movie.releaseDate));

const SeerrTvResult = SeerrResultBase.extend({
  mediaType: z.literal('tv'),
  name: z.string(),
  firstAirDate: z.string().nullish(),
}).transform((show) => catalogItem('series', show, show.name, show.firstAirDate));

const SeerrOtherResult = z.object({ mediaType: z.string() }).transform(() => null);

export const SeerrCatalogPage = z
  .object({
    page: z.number().int(),
    totalPages: z.number().int(),
    results: z.array(z.union([SeerrMovieResult, SeerrTvResult, SeerrOtherResult])),
  })
  .transform(
    ({ page, totalPages, results }): CatalogPage => ({
      page,
      totalPages,
      items: results.filter((item) => item !== null),
    }),
  );

export const SeerrSeasonAvailability = z
  .object({
    seasons: z.array(
      z.object({
        seasonNumber: z.number().int(),
        name: z.string().nullish(),
        episodeCount: z.number().int().nullish(),
      }),
    ),
    mediaInfo: SeerrMediaInfo.nullish(),
  })
  .transform(({ seasons, mediaInfo }): SeasonAvailability[] => {
    const statuses = new Map(
      mediaInfo?.seasons?.map((season) => [season.seasonNumber, season.status]),
    );
    return seasons
      .filter((season) => season.seasonNumber > 0)
      .map((season) => ({
        number: season.seasonNumber,
        name: season.name ?? `Season ${season.seasonNumber}`,
        episodeCount: season.episodeCount ?? 0,
        state: mediaState(statuses.get(season.seasonNumber)),
      }));
  });
