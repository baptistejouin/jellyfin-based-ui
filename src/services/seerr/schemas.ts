import { z } from 'zod';

import type {
  CatalogPage,
  CrewGroup,
  ExternalLink,
  MediaDetails,
  MediaItem,
  MediaKind,
  Person,
  PersonDetails,
  Trailer,
} from '@/domain/media';
import type {
  CatalogEpisode,
  RequestAccount,
  RequestQuota,
  RequestState,
  RequestStatus,
  SeasonAvailability,
} from '@/domain/request';
import {
  Permission,
  MEDIA_STATES,
  REQUEST_DECLINED,
  REQUEST_FAILED,
  REQUEST_COMPLETED,
  TMDB_IMAGES,
  APPROVALS,
  REQUEST_KINDS,
  CAST_LIMIT,
  CREW_ROLES,
  CREW_ORDER,
  NO_USER_STATE,
  RATING_REGION,
  NON_FICTION_GENRES,
  SELF_ROLE,
  FULL_SERIES_EPISODES,
} from './constants';

export const SeerrUserId = z
  .object({ id: z.number().int().positive() })
  .transform((user) => user.id);

export const SeerrUserIds = z.array(SeerrUserId);

export const SeerrRequestPermissions = z
  .object({ permissions: z.number().int() })
  .transform(({ permissions }) => {
    const has = (flag: number) => (permissions & (flag | Permission.ADMIN)) !== 0;
    return {
      movies: has(Permission.REQUEST) || has(Permission.REQUEST_MOVIE),
      series: has(Permission.REQUEST) || has(Permission.REQUEST_TV),
    };
  });

const SeerrQuotaEntry = z
  .object({
    limit: z.number().int().nullish(),
    used: z.number().int().nullish(),
    remaining: z.number().int().nullish(),
    restricted: z.boolean().nullish(),
    days: z.number().int().nullish(),
  })
  .transform(({ limit, used, remaining, restricted, days }): RequestQuota | undefined => {
    if (!limit) return undefined;
    const left = restricted ? 0 : (remaining ?? limit - (used ?? 0));
    return { limit, remaining: Math.max(0, left), days: days || undefined };
  });

export const SeerrQuota = z.object({ movie: SeerrQuotaEntry, tv: SeerrQuotaEntry });

export function toRequestAccount(
  permissions: z.output<typeof SeerrRequestPermissions>,
  quota: z.output<typeof SeerrQuota>,
): RequestAccount {
  return {
    movie: { allowed: permissions.movies, quota: quota.movie },
    series: { allowed: permissions.series, quota: quota.tv },
  };
}

const SeerrMediaInfo = z.object({
  status: z.number().int(),
  jellyfinMediaId: z.string().nullish(),
  requests: z
    .array(
      z.object({
        id: z.number().int(),
        status: z.number().int(),
        is4k: z.boolean().nullish(),
        seasons: z.array(z.object({ seasonNumber: z.number().int() })).nullish(),
      }),
    )
    .nullish(),
  seasons: z
    .array(z.object({ seasonNumber: z.number().int(), status: z.number().int() }))
    .nullish(),
  downloadStatus: z.array(z.object({ size: z.number(), sizeLeft: z.number() })).nullish(),
});
type SeerrMediaInfo = z.output<typeof SeerrMediaInfo>;

function mediaState(status: number | undefined): RequestState {
  return (status !== undefined && MEDIA_STATES[status]) || 'requestable';
}

function latestRequestStatus(requests: SeerrMediaInfo['requests']): number | undefined {
  const standard = requests?.filter((request) => !request.is4k) ?? [];
  if (standard.length === 0) return undefined;
  return standard.reduce((last, request) => (request.id > last.id ? request : last)).status;
}

function downloadProgress(downloads: SeerrMediaInfo['downloadStatus']): number | undefined {
  if (!downloads?.length) return undefined;
  const size = downloads.reduce((total, download) => total + download.size, 0);
  const left = downloads.reduce((total, download) => total + download.sizeLeft, 0);
  return size > 0 ? Math.min(1, Math.max(0, 1 - left / size)) : 0;
}

export function requestStatus(info: SeerrMediaInfo | null | undefined): RequestStatus {
  const state = mediaState(info?.status);
  const download = downloadProgress(info?.downloadStatus);
  if (state === 'available' || state === 'partial') {
    return { state, libraryId: info?.jellyfinMediaId ?? undefined, download };
  }
  const latest = latestRequestStatus(info?.requests);
  if (latest === REQUEST_FAILED) return { state: 'failed' };
  return { state, approval: latest === undefined ? undefined : APPROVALS[latest], download };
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
type SeerrResultBase = z.output<typeof SeerrResultBase>;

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

const SeerrMovieTitle = SeerrResultBase.extend({
  title: z.string(),
  releaseDate: z.string().nullish(),
});

const SeerrTvTitle = SeerrResultBase.extend({
  name: z.string(),
  firstAirDate: z.string().nullish(),
});

function movieItem(movie: z.output<typeof SeerrMovieTitle>): MediaItem {
  return catalogItem('movie', movie, movie.title, movie.releaseDate);
}

function seriesItem(show: z.output<typeof SeerrTvTitle>): MediaItem {
  return catalogItem('series', show, show.name, show.firstAirDate);
}

const SeerrMovieResult = SeerrMovieTitle.extend({ mediaType: z.literal('movie') }).transform(
  movieItem,
);

const SeerrTvResult = SeerrTvTitle.extend({ mediaType: z.literal('tv') }).transform(seriesItem);

export const SeerrRequestedMovie = SeerrMovieTitle.transform(movieItem);
export const SeerrRequestedSeries = SeerrTvTitle.transform(seriesItem);

type RequestedTitle = {
  kind: MediaKind;
  tmdbId: number;
  requestedBy?: string;
  requestedAt?: string;
};

export const SeerrRequests = z
  .object({
    results: z.array(
      z.object({
        is4k: z.boolean().nullish(),
        createdAt: z.string().nullish(),
        requestedBy: z
          .object({
            displayName: z.string().nullish(),
            jellyfinUsername: z.string().nullish(),
            username: z.string().nullish(),
          })
          .nullish(),
        media: z.object({
          tmdbId: z.number().int().positive(),
          mediaType: z.enum(['movie', 'tv']),
        }),
      }),
    ),
  })
  .transform(({ results }) => {
    const seen = new Map<string, RequestedTitle>();
    for (const { is4k, createdAt, requestedBy, media } of results) {
      const key = `${media.mediaType}:${media.tmdbId}`;
      if (!is4k && !seen.has(key)) {
        seen.set(key, {
          kind: REQUEST_KINDS[media.mediaType],
          tmdbId: media.tmdbId,
          requestedBy:
            requestedBy?.displayName ||
            requestedBy?.jellyfinUsername ||
            requestedBy?.username ||
            undefined,
          requestedAt: createdAt ?? undefined,
        });
      }
    }
    return [...seen.values()];
  });

const SeerrPersonResult = z
  .object({
    mediaType: z.literal('person'),
    id: z.number().int().positive(),
    name: z.string(),
    profilePath: z.string().nullish(),
    knownFor: z
      .array(z.object({ title: z.string().nullish(), name: z.string().nullish() }))
      .nullish(),
  })
  .transform(
    (person): Person => ({
      id: String(person.id),
      source: 'catalog',
      name: person.name,
      knownFor: (person.knownFor ?? []).flatMap((work) => work.title ?? work.name ?? []),
      imageUrl: tmdbImage(person.profilePath, 'w185'),
    }),
  );

const SeerrOtherResult = z.object({ mediaType: z.string() }).transform(() => null);

function isPerson(result: MediaItem | Person | null): result is Person {
  return result !== null && !('kind' in result);
}

function isTitle(result: MediaItem | Person | null): result is MediaItem {
  return result !== null && 'kind' in result;
}

export const SeerrCatalogPage = z
  .object({
    page: z.number().int(),
    totalPages: z.number().int(),
    results: z.array(
      z.union([SeerrMovieResult, SeerrTvResult, SeerrPersonResult, SeerrOtherResult]),
    ),
  })
  .transform(({ page, totalPages, results }): CatalogPage => {
    const [first = null] = results;
    return {
      page,
      totalPages,
      items: results.filter(isTitle),
      people: results.filter(isPerson),
      topPerson: page === 1 && isPerson(first) ? first : undefined,
    };
  });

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
    const requested = new Map<number, RequestState>();
    const activeRequests = (mediaInfo?.requests ?? [])
      .filter(
        (request) =>
          !request.is4k &&
          request.status !== REQUEST_DECLINED &&
          request.status !== REQUEST_COMPLETED,
      )
      .sort((a, b) => a.id - b.id);
    for (const request of activeRequests) {
      const state = request.status === REQUEST_FAILED ? 'failed' : 'processing';
      for (const season of request.seasons ?? []) requested.set(season.seasonNumber, state);
    }

    return seasons
      .filter((season) => season.seasonNumber > 0)
      .map((season) => {
        const fromMedia = mediaState(statuses.get(season.seasonNumber));
        const state =
          fromMedia === 'requestable'
            ? (requested.get(season.seasonNumber) ?? 'requestable')
            : fromMedia;
        return {
          number: season.seasonNumber,
          name: season.name ?? `Season ${season.seasonNumber}`,
          episodeCount: season.episodeCount ?? 0,
          state,
        };
      });
  });

export const SeerrRequestId = z.object({ id: z.number().int() }).transform((request) => request.id);

const SeerrPerson = z.object({
  id: z.number().int(),
  name: z.string(),
  profilePath: z.string().nullish(),
});
type SeerrPerson = z.output<typeof SeerrPerson>;

const SeerrCredits = z.object({
  cast: z.array(SeerrPerson.extend({ character: z.string().nullish() })),
  crew: z.array(SeerrPerson.extend({ job: z.string() })),
});
type SeerrCredits = z.output<typeof SeerrCredits>;

const SeerrNamed = z.object({ name: z.string() });

const SeerrVideo = z.object({
  name: z.string().nullish(),
  key: z.string().nullish(),
  site: z.string().nullish(),
  type: z.string().nullish(),
});

function tmdbPerson(person: SeerrPerson, role?: string | null): Person {
  return {
    id: String(person.id),
    source: 'catalog',
    name: person.name,
    role: role || undefined,
    imageUrl: tmdbImage(person.profilePath, 'w185'),
  };
}

function catalogCredits(credits: SeerrCredits | null | undefined, creators: SeerrPerson[] = []) {
  const groups = new Map<string, Map<number, Person>>();
  const add = (role: string, person: SeerrPerson) => {
    const group = groups.get(role) ?? new Map<number, Person>();
    groups.set(role, group);
    if (!group.has(person.id)) group.set(person.id, tmdbPerson(person));
  };

  for (const creator of creators) add('Creator', creator);
  for (const member of credits?.crew ?? []) {
    const role = CREW_ROLES[member.job];
    if (role) add(role, member);
  }

  const crew: CrewGroup[] = CREW_ORDER.flatMap((role) => {
    const people = groups.get(role);
    return people ? [{ role, people: [...people.values()] }] : [];
  });
  const cast = (credits?.cast ?? [])
    .slice(0, CAST_LIMIT)
    .map((member) => tmdbPerson(member, member.character));
  return { cast, crew };
}

function catalogTrailer(
  videos: z.output<typeof SeerrVideo>[] | null | undefined,
): Trailer | undefined {
  const video = videos?.find(
    (entry) => entry.site === 'YouTube' && entry.type === 'Trailer' && entry.key,
  );
  if (!video?.key) return undefined;
  return {
    title: video.name || 'Trailer',
    url: `https://www.youtube.com/watch?v=${video.key}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.key}?autoplay=1&rel=0`,
  };
}

function catalogLinks(
  kind: MediaKind,
  tmdbId: number,
  imdbId: string | null | undefined,
  tvdbId?: number | null,
): ExternalLink[] {
  const section = kind === 'series' ? 'tv' : 'movie';
  const links: ExternalLink[] = [];
  if (imdbId) links.push({ name: 'IMDb', url: `https://www.imdb.com/title/${imdbId}` });
  links.push({ name: 'TheMovieDb', url: `https://www.themoviedb.org/${section}/${tmdbId}` });
  if (tvdbId) links.push({ name: 'TheTVDB', url: `https://thetvdb.com/?tab=series&id=${tvdbId}` });
  return links;
}

function names(values: { name: string }[] | null | undefined): string[] {
  return (values ?? []).map((value) => value.name);
}

const SeerrDetailsBase = SeerrResultBase.extend({
  overview: z.string().nullish(),
  tagline: z.string().nullish(),
  status: z.string().nullish(),
  originalLanguage: z.string().nullish(),
  genres: z.array(SeerrNamed).nullish(),
  keywords: z.array(SeerrNamed).nullish(),
  credits: SeerrCredits.nullish(),
  relatedVideos: z.array(SeerrVideo).nullish(),
  productionCountries: z.array(SeerrNamed).nullish(),
});
type SeerrDetailsBase = z.output<typeof SeerrDetailsBase>;

function catalogDetails(
  item: MediaItem,
  details: SeerrDetailsBase,
): Omit<
  MediaDetails,
  | 'studios'
  | 'releaseDate'
  | 'endDate'
  | 'originalTitle'
  | 'officialRating'
  | 'runtimeMinutes'
  | 'links'
  | 'cast'
  | 'crew'
> {
  return {
    ...item,
    tmdbId: String(details.id),
    overview: details.overview || undefined,
    tagline: details.tagline || undefined,
    heroUrl: tmdbImage(details.backdropPath, 'w1280'),
    posterLargeUrl: tmdbImage(details.posterPath, 'original'),
    genres: names(details.genres),
    tags: names(details.keywords),
    countries: names(details.productionCountries),
    status: details.status || undefined,
    originalLanguage: details.originalLanguage || undefined,
    fullCreditsUrl: `https://www.themoviedb.org/${item.kind === 'series' ? 'tv' : 'movie'}/${details.id}/cast`,
    trailer: catalogTrailer(details.relatedVideos),
    userState: NO_USER_STATE,
  };
}

export const SeerrMovieDetails = SeerrDetailsBase.extend({
  title: z.string(),
  originalTitle: z.string().nullish(),
  releaseDate: z.string().nullish(),
  runtime: z.number().nullish(),
  budget: z.number().nullish(),
  imdbId: z.string().nullish(),
  productionCompanies: z.array(SeerrNamed).nullish(),
  releases: z
    .object({
      results: z.array(
        z.object({
          iso_3166_1: z.string(),
          release_dates: z.array(z.object({ certification: z.string().nullish() })),
        }),
      ),
    })
    .nullish(),
}).transform((movie): MediaDetails => {
  const item = catalogItem('movie', movie, movie.title, movie.releaseDate);
  const certification = movie.releases?.results
    .find((release) => release.iso_3166_1 === RATING_REGION)
    ?.release_dates.find((date) => date.certification)?.certification;
  return {
    ...catalogDetails(item, movie),
    studios: names(movie.productionCompanies),
    releaseDate: movie.releaseDate || undefined,
    originalTitle: movie.originalTitle || undefined,
    officialRating: certification || undefined,
    runtimeMinutes: movie.runtime || undefined,
    budget: movie.budget || undefined,
    links: catalogLinks('movie', movie.id, movie.imdbId),
    ...catalogCredits(movie.credits),
  };
});

export const SeerrSeriesDetails = SeerrDetailsBase.extend({
  name: z.string(),
  originalName: z.string().nullish(),
  firstAirDate: z.string().nullish(),
  lastAirDate: z.string().nullish(),
  episodeRunTime: z.array(z.number()).nullish(),
  networks: z.array(SeerrNamed).nullish(),
  createdBy: z
    .array(z.object({ id: z.number().int(), name: z.string(), profile_path: z.string().nullish() }))
    .nullish(),
  contentRatings: z
    .object({
      results: z.array(z.object({ iso_3166_1: z.string(), rating: z.string().nullish() })),
    })
    .nullish(),
  externalIds: z.object({ imdbId: z.string().nullish(), tvdbId: z.number().nullish() }).nullish(),
}).transform((show): MediaDetails => {
  const item = catalogItem('series', show, show.name, show.firstAirDate);
  const creators = (show.createdBy ?? []).map((creator) => ({
    id: creator.id,
    name: creator.name,
    profilePath: creator.profile_path,
  }));
  const rating = show.contentRatings?.results.find(
    (entry) => entry.iso_3166_1 === RATING_REGION,
  )?.rating;
  return {
    ...catalogDetails(item, show),
    studios: names(show.networks),
    releaseDate: show.firstAirDate || undefined,
    endDate: show.lastAirDate || undefined,
    originalTitle: show.originalName || undefined,
    officialRating: rating || undefined,
    runtimeMinutes: show.episodeRunTime?.[0] || undefined,
    links: catalogLinks('series', show.id, show.externalIds?.imdbId, show.externalIds?.tvdbId),
    ...catalogCredits(show.credits, creators),
  };
});

function tmdbStill(path: string | null | undefined): string | undefined {
  const file = path?.match(/\/t\/p\/[^/]+\/+(.+)$/)?.[1] ?? path?.replace(/^\/+/, '');
  return file ? tmdbImage(`/${file}`, 'w300') : undefined;
}

export const SeerrSeasonEpisodes = z
  .object({
    episodes: z.array(
      z.object({
        episodeNumber: z.number().int(),
        name: z.string().nullish(),
        overview: z.string().nullish(),
        airDate: z.string().nullish(),
        stillPath: z.string().nullish(),
      }),
    ),
  })
  .transform(({ episodes }): CatalogEpisode[] =>
    episodes.map((episode) => ({
      number: episode.episodeNumber,
      title: episode.name || `Episode ${episode.episodeNumber}`,
      overview: episode.overview || undefined,
      thumbUrl: tmdbStill(episode.stillPath),
      airDate: episode.airDate || undefined,
    })),
  );

export const SeerrPersonDetails = z
  .object({
    id: z.number().int(),
    name: z.string(),
    biography: z.string().nullish(),
    birthday: z.string().nullish(),
    deathday: z.string().nullish(),
    placeOfBirth: z.string().nullish(),
    profilePath: z.string().nullish(),
    imdbId: z.string().nullish(),
    homepage: z.string().nullish(),
  })
  .transform((person): PersonDetails => {
    const links: ExternalLink[] = [];
    if (person.imdbId) {
      links.push({ name: 'IMDb', url: `https://www.imdb.com/name/${person.imdbId}` });
    }
    links.push({ name: 'TheMovieDb', url: `https://www.themoviedb.org/person/${person.id}` });
    if (person.homepage) links.push({ name: 'Website', url: person.homepage });
    return {
      id: String(person.id),
      name: person.name,
      imageUrl: tmdbImage(person.profilePath, 'w500'),
      imageLargeUrl: tmdbImage(person.profilePath, 'original'),
      biography: person.biography || undefined,
      birthDate: person.birthday || undefined,
      deathDate: person.deathday || undefined,
      birthPlace: person.placeOfBirth || undefined,
      links,
    };
  });

const SeerrCredit = SeerrResultBase.extend({
  mediaType: z.string(),
  title: z.string().nullish(),
  name: z.string().nullish(),
  releaseDate: z.string().nullish(),
  firstAirDate: z.string().nullish(),
  voteCount: z.number().nullish(),
  episodeCount: z.number().nullish(),
  character: z.string().nullish(),
  genreIds: z.array(z.number()).nullish(),
});
type SeerrCredit = z.output<typeof SeerrCredit>;

function isAppearance(credit: SeerrCredit): boolean {
  return (
    SELF_ROLE.test(credit.character ?? '') ||
    (credit.genreIds ?? []).some((genre) => NON_FICTION_GENRES.has(genre))
  );
}

function prominence(credit: SeerrCredit): number {
  const votes = credit.voteCount ?? 0;
  if (credit.mediaType !== 'tv') return votes;
  return (votes * Math.min(credit.episodeCount ?? 1, FULL_SERIES_EPISODES)) / FULL_SERIES_EPISODES;
}

function creditItem(credit: SeerrCredit): MediaItem | null {
  if (credit.mediaType === 'movie' && credit.title) {
    return catalogItem('movie', credit, credit.title, credit.releaseDate);
  }
  if (credit.mediaType === 'tv' && credit.name) {
    return catalogItem('series', credit, credit.name, credit.firstAirDate);
  }
  return null;
}

export const SeerrFilmography = z
  .object({ cast: z.array(SeerrCredit), crew: z.array(SeerrCredit) })
  .transform(({ cast, crew }): MediaItem[] => {
    const best = new Map<string, SeerrCredit>();
    for (const credit of [...cast, ...crew]) {
      if (isAppearance(credit)) continue;
      const key = `${credit.mediaType}-${credit.id}`;
      const current = best.get(key);
      if (!current || prominence(credit) > prominence(current)) best.set(key, credit);
    }
    return [...best.values()]
      .sort((a, b) => prominence(b) - prominence(a))
      .flatMap((credit) => creditItem(credit) ?? []);
  });
