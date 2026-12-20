import type { ItemSortBy, RecommendationType } from '@jellyfin/sdk/lib/generated-client/models';
import type { getLibraryApi } from '@jellyfin/sdk/lib/utils/api';

import type { LibrarySort, MediaKind, RecommendationReason } from '@/domain/media';

export type ItemsQuery = NonNullable<Parameters<ReturnType<typeof getLibraryApi>['getItems']>[0]>;

export const DEVICE_ID_KEY = 'jr.deviceId';

export const TIMEOUT_MS = 8000;

export const MAX_STREAMING_BITRATE = 120_000_000;

export const PREFERENCES = { displayPreferencesId: 'usersettings', client: 'jellyfin-reworked' };

export const DISMISSED_SHOWS_KEY = 'dismissedShows';

export const ITEM_KIND: Record<MediaKind, 'Movie' | 'Series'> = {
  movie: 'Movie',
  series: 'Series',
};

export const TICKS_PER_MINUTE = 600_000_000;

export const TICKS_PER_SECOND = 10_000_000;

export const ON_SCREEN = new Set(['Actor', 'GuestStar']);

export const CREW_ROLES: Record<string, string> = {
  Creator: 'Creator',
  Director: 'Director',
  Writer: 'Writer',
  Producer: 'Producer',
  Composer: 'Music',
};

export const CREW_ORDER = Object.values(CREW_ROLES);

export const ROW_LIMIT = 20;

export const CARD_QUERY = {
  recursive: true,
  enableImageTypes: ['Primary', 'Backdrop', 'Thumb', 'Logo'],
  imageTypeLimit: 1,
  enableUserData: true,
  enableTotalRecordCount: false,
} satisfies ItemsQuery;

export const WATCH_QUERY = {
  limit: ROW_LIMIT,
  enableImageTypes: ['Primary', 'Backdrop', 'Thumb', 'Logo'],
  imageTypeLimit: 1,
  enableUserData: true,
  enableTotalRecordCount: false,
} satisfies ItemsQuery;

export const SORT_FIELD = {
  name: 'SortName',
  released: 'PremiereDate',
  added: 'DateCreated',
  runtime: 'Runtime',
} satisfies Record<Exclude<LibrarySort, 'random'>, ItemSortBy>;

export const RECOMMENDATION_REASON = {
  SimilarToRecentlyPlayed: 'watched',
  SimilarToLikedItem: 'liked',
  HasDirectorFromRecentlyPlayed: 'director',
  HasLikedDirector: 'director',
  HasActorFromRecentlyPlayed: 'actor',
  HasLikedActor: 'actor',
} satisfies Record<RecommendationType, RecommendationReason>;
