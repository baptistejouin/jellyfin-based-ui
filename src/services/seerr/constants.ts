import type { ServiceErrorCode } from '@/domain/errors';
import type { MediaKind } from '@/domain/media';
import type { RequestApproval, RequestState } from '@/domain/request';

export const TIMEOUT_MS = 8000;

export const REQUEST_ERRORS: Partial<Record<number, ServiceErrorCode>> = {
  403: 'request-not-allowed',
  409: 'already-requested',
};

export const RECENT_REQUESTS = 12;

export const Permission = {
  ADMIN: 2,
  REQUEST: 32,
  REQUEST_MOVIE: 262144,
  REQUEST_TV: 524288,
} as const;

export const MEDIA_STATES: Record<number, RequestState> = {
  1: 'requestable',
  2: 'processing',
  3: 'processing',
  4: 'partial',
  5: 'available',
  6: 'blocked',
  7: 'requestable',
};

export const REQUEST_PENDING = 1;

export const REQUEST_DECLINED = 3;

export const REQUEST_FAILED = 4;

export const REQUEST_COMPLETED = 5;

export const TMDB_IMAGES = 'https://image.tmdb.org/t/p';

export const APPROVALS: Record<number, RequestApproval> = {
  [REQUEST_PENDING]: 'pending',
  [REQUEST_DECLINED]: 'declined',
};

export const REQUEST_KINDS: Record<'movie' | 'tv', MediaKind> = { movie: 'movie', tv: 'series' };

export const CAST_LIMIT = 20;

export const CREW_ROLES: Record<string, string> = {
  Director: 'Director',
  Screenplay: 'Writer',
  Writer: 'Writer',
  Story: 'Writer',
  Novel: 'Writer',
  Producer: 'Producer',
  'Original Music Composer': 'Music',
  Music: 'Music',
};

export const CREW_ORDER = ['Creator', 'Director', 'Writer', 'Producer', 'Music'];

export const NO_USER_STATE = { played: false, favorite: false, progress: 0 };

export const RATING_REGION = 'US';

export const NON_FICTION_GENRES = new Set([10763, 10767]);

export const SELF_ROLE = /^(self|himself|herself|themselves)\b/i;

export const FULL_SERIES_EPISODES = 10;
