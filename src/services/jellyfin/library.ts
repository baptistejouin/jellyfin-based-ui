import { RecommendationType, type ItemSortBy } from '@jellyfin/sdk/lib/generated-client/models';
import {
  getLibraryApi,
  getMovieApi,
  getShowApi,
  getUserDataApi,
} from '@jellyfin/sdk/lib/utils/api';
import { z } from 'zod';

import type {
  Episode,
  LibraryPage,
  LibrarySort,
  LibraryDetails,
  MediaItem,
  MediaKind,
  Recommendation,
  RecommendationReason,
  Season,
  SortOrder,
  WatchItem,
} from '@/domain/media';
import { baseUrl, getApi } from './client';
import { call } from './errors';
import {
  ITEM_KIND,
  JellyfinDetails,
  JellyfinEpisode,
  JellyfinMedia,
  JellyfinPlayedEpisode,
  JellyfinSeason,
  JellyfinTmdbId,
  JellyfinWatchItem,
} from './schemas';

type ItemsQuery = NonNullable<Parameters<ReturnType<typeof getLibraryApi>['getItems']>[0]>;

const ROW_LIMIT = 20;

const CARD_QUERY = {
  recursive: true,
  enableImageTypes: ['Primary', 'Backdrop', 'Thumb', 'Logo'],
  imageTypeLimit: 1,
  enableUserData: true,
  enableTotalRecordCount: false,
} satisfies ItemsQuery;

const WATCH_QUERY = {
  limit: ROW_LIMIT,
  enableImageTypes: ['Primary', 'Backdrop', 'Thumb', 'Logo'],
  imageTypeLimit: 1,
  enableUserData: true,
  enableTotalRecordCount: false,
} satisfies ItemsQuery;

const SORT_FIELD = {
  name: 'SortName',
  released: 'PremiereDate',
  added: 'DateCreated',
  runtime: 'Runtime',
} satisfies Record<Exclude<LibrarySort, 'random'>, ItemSortBy>;

function sortField(kind: MediaKind, sort: Exclude<LibrarySort, 'random'>) {
  return sort === 'added' && kind === 'series' ? 'DateLastContentAdded' : SORT_FIELD[sort];
}

function fetchMedia(query: ItemsQuery): Promise<MediaItem[]> {
  return call(async () => {
    const { data } = await getLibraryApi(getApi()).getItems({
      ...CARD_QUERY,
      ...query,
    });
    return z.array(JellyfinMedia).parse(data.Items ?? []);
  });
}

export function getLibraryPage(
  kind: MediaKind,
  sort: Exclude<LibrarySort, 'random'>,
  order: SortOrder,
  startIndex: number,
  limit: number,
): Promise<LibraryPage> {
  return call(async () => {
    const { data } = await getLibraryApi(getApi()).getItems({
      ...CARD_QUERY,
      includeItemTypes: [ITEM_KIND[kind]],
      sortBy: [sortField(kind, sort), 'SortName'],
      sortOrder: [order === 'asc' ? 'Ascending' : 'Descending', 'Ascending'],
      startIndex,
      limit,
      enableTotalRecordCount: true,
    });
    return {
      items: z.array(JellyfinMedia).parse(data.Items ?? []),
      total: data.TotalRecordCount ?? 0,
    };
  });
}

export function getLibraryIds(kind: MediaKind): Promise<string[]> {
  return call(async () => {
    const { data } = await getLibraryApi(getApi()).getItems({
      includeItemTypes: [ITEM_KIND[kind]],
      recursive: true,
      sortBy: ['SortName'],
      enableImages: false,
      enableUserData: false,
      enableTotalRecordCount: false,
    });
    return z
      .array(z.object({ Id: z.string() }))
      .parse(data.Items ?? [])
      .map((item) => item.Id);
  });
}

export async function getItemsByIds(ids: string[]): Promise<MediaItem[]> {
  if (ids.length === 0) return [];
  const items = await fetchMedia({ ids });
  return ids.flatMap((id) => items.find((item) => item.id === id) ?? []);
}

export function getLatestItems(kind: MediaKind): Promise<MediaItem[]> {
  return fetchMedia({
    includeItemTypes: [ITEM_KIND[kind]],
    sortBy: [sortField(kind, 'added')],
    sortOrder: ['Descending'],
    limit: ROW_LIMIT,
  });
}

const RECOMMENDATION_REASON = {
  SimilarToRecentlyPlayed: 'watched',
  SimilarToLikedItem: 'liked',
  HasDirectorFromRecentlyPlayed: 'director',
  HasLikedDirector: 'director',
  HasActorFromRecentlyPlayed: 'actor',
  HasLikedActor: 'actor',
} satisfies Record<RecommendationType, RecommendationReason>;

const JellyfinRecommendation = z.object({
  RecommendationType: z.enum(RecommendationType),
  BaselineItemName: z.string().nullish(),
  Items: z.array(JellyfinMedia).nullish(),
});

export function getMovieRecommendations(): Promise<Recommendation[]> {
  return call(async () => {
    const { data } = await getMovieApi(getApi()).getMovieRecommendations({
      categoryLimit: 6,
      itemLimit: ROW_LIMIT,
    });
    return z
      .array(JellyfinRecommendation)
      .parse(data)
      .flatMap((category) =>
        category.BaselineItemName && category.Items?.length
          ? {
              reason: RECOMMENDATION_REASON[category.RecommendationType],
              basedOn: category.BaselineItemName,
              items: category.Items,
            }
          : [],
      );
  });
}

export function getFavorites(): Promise<MediaItem[]> {
  return fetchMedia({
    isFavorite: true,
    includeItemTypes: [ITEM_KIND.movie, ITEM_KIND.series],
    sortBy: ['SortName'],
  });
}

export function searchLibrary(term: string): Promise<MediaItem[]> {
  return fetchMedia({
    searchTerm: term,
    includeItemTypes: [ITEM_KIND.movie, ITEM_KIND.series],
    limit: 100,
  });
}

export function getFeaturedCandidates(): Promise<string[]> {
  return call(async () => {
    const { data } = await getLibraryApi(getApi()).getItems({
      includeItemTypes: [ITEM_KIND.movie],
      recursive: true,
      isPlayed: false,
      hasOverview: true,
      imageTypes: ['Backdrop'],
      sortBy: ['CommunityRating'],
      sortOrder: ['Descending'],
      limit: 40,
      enableImages: false,
      enableUserData: false,
      enableTotalRecordCount: false,
    });
    return z
      .array(z.object({ Id: z.string() }))
      .parse(data.Items ?? [])
      .map((item) => item.Id);
  });
}

export function getFeaturedItems(ids: string[]): Promise<LibraryDetails[]> {
  if (ids.length === 0) return Promise.resolve([]);
  return call(async () => {
    const { data } = await getLibraryApi(getApi()).getItems({
      ...CARD_QUERY,
      ids,
      fields: ['Overview', 'Genres', 'People'],
    });
    const items = z.array(JellyfinDetails).parse(data.Items ?? []);
    return ids.flatMap((id) => items.find((item) => item.id === id) ?? []);
  });
}

export function getContinueWatching(): Promise<WatchItem[]> {
  return call(async () => {
    const library = getLibraryApi(getApi());
    const [resume, nextUp, played] = await Promise.all([
      library.getResumeItems({
        ...WATCH_QUERY,
        mediaTypes: ['Video'],
        includeItemTypes: ['Movie', 'Episode'],
      }),
      getShowApi(getApi()).getNextUp({
        ...WATCH_QUERY,
        enableResumable: false,
      }),
      library.getItems({
        includeItemTypes: ['Episode'],
        recursive: true,
        isPlayed: true,
        sortBy: ['DatePlayed'],
        sortOrder: ['Descending'],
        limit: 100,
        enableImages: false,
        enableUserData: true,
        enableTotalRecordCount: false,
      }),
    ]);

    const seriesLastPlayed = new Map<string, string>();
    for (const episode of z.array(JellyfinPlayedEpisode).parse(played.data.Items ?? [])) {
      if (episode.seriesId && episode.lastPlayedAt && !seriesLastPlayed.has(episode.seriesId)) {
        seriesLastPlayed.set(episode.seriesId, episode.lastPlayedAt);
      }
    }

    const inProgress = z.array(JellyfinWatchItem).parse(resume.data.Items ?? []);
    const startedSeries = new Set(inProgress.flatMap((item) => item.seriesId ?? []));
    const upNext = z
      .array(JellyfinWatchItem)
      .parse(nextUp.data.Items ?? [])
      .filter((item) => !item.seriesId || !startedSeries.has(item.seriesId))
      .map((item) => ({
        ...item,
        lastPlayedAt: item.seriesId ? seriesLastPlayed.get(item.seriesId) : undefined,
      }));

    return [...inProgress, ...upNext]
      .sort((a, b) => (b.lastPlayedAt ?? '').localeCompare(a.lastPlayedAt ?? ''))
      .slice(0, ROW_LIMIT);
  });
}

export function getItemDetails(id: string): Promise<LibraryDetails> {
  return call(async () => {
    const { data } = await getLibraryApi(getApi()).getItem({ itemId: id });
    return JellyfinDetails.parse(data);
  });
}

export function getPersonTmdbId(personId: string): Promise<string | undefined> {
  return call(async () => {
    const { data } = await getLibraryApi(getApi()).getItem({ itemId: personId });
    return JellyfinTmdbId.parse(data);
  });
}

export function getSeasons(seriesId: string): Promise<Season[]> {
  return call(async () => {
    const { data } = await getShowApi(getApi()).getSeasons({
      seriesId,
      enableUserData: true,
    });
    return z.array(JellyfinSeason).parse(data.Items ?? []);
  });
}

const NextUpEpisode = z.object({
  Id: z.string(),
  SeasonId: z.string().nullish(),
});

export function getNextUp(
  seriesId: string,
): Promise<{ id: string; seasonId?: string } | undefined> {
  return call(async () => {
    const { data } = await getShowApi(getApi()).getNextUp({
      seriesId,
      limit: 1,
      enableResumable: true,
      enableImages: false,
      enableTotalRecordCount: false,
    });
    const item = data.Items?.[0];
    if (!item) return undefined;
    const next = NextUpEpisode.parse(item);
    return { id: next.Id, seasonId: next.SeasonId ?? undefined };
  });
}

export function getEpisodes(seriesId: string, seasonId: string): Promise<Episode[]> {
  return call(async () => {
    const { data } = await getShowApi(getApi()).getEpisodes({
      seriesId,
      seasonId,
      fields: ['Overview'],
      enableUserData: true,
    });
    return z.array(JellyfinEpisode).parse(data.Items ?? []);
  });
}

export function setPlayed(id: string, played: boolean): Promise<void> {
  return call(async () => {
    const api = getUserDataApi(getApi());
    await (played ? api.markPlayedItem({ itemId: id }) : api.markUnplayedItem({ itemId: id }));
  });
}

export function setFavorite(id: string, favorite: boolean): Promise<void> {
  return call(async () => {
    const api = getUserDataApi(getApi());
    await (favorite
      ? api.markFavoriteItem({ itemId: id })
      : api.unmarkFavoriteItem({ itemId: id }));
  });
}

export function refreshLibrary(): Promise<void> {
  return call(async () => {
    await getLibraryApi(getApi()).refreshLibrary();
  });
}

export function dashboardUrl(): string {
  return `${baseUrl()}/web/`;
}
