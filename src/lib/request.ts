import { revalidate } from '@solidjs/router';
import { createMemo, createSignal } from 'solid-js';

import type { MediaKind } from '@/domain/media';
import type {
  RequestAccount,
  RequestAllowance,
  RequestApproval,
  RequestState,
  RequestStatus,
} from '@/domain/request';
import { errorMessage } from './errors';
import { settle, settledValue, type Settled } from '@/utils/errors';
import { formatShortDate } from '@/utils/format';
import { requestMedia } from './mutations';
import {
  getCatalogDetails,
  getCatalogSeasons,
  getRecentRequests,
  getRequestAccount,
} from './queries';

export const REQUEST_BADGES: Partial<Record<RequestState, string>> = {
  processing: 'Processing',
  partial: 'Partial',
  available: 'Available',
  failed: 'Failed',
};

export const SEASON_STATES: Partial<Record<RequestState, string>> = {
  ...REQUEST_BADGES,
  blocked: 'Unavailable',
};

const APPROVAL_BADGES: Record<RequestApproval, string> = {
  pending: 'Pending approval',
  declined: 'Declined',
};

export function canRequest(status: RequestStatus | undefined): boolean {
  return status?.state === 'requestable' && !status.approval && status.download === undefined;
}

export function isInLibrary(status: RequestStatus | undefined): boolean {
  return Boolean(status?.libraryId);
}

export function requestOrigin(status: RequestStatus | undefined): string | undefined {
  const parts = [status?.requestedBy, formatShortDate(status?.requestedAt)].filter(Boolean);
  return parts.length ? parts.join(' · ') : undefined;
}

export function requestBadge(status: RequestStatus | undefined): string | undefined {
  if (!status) return undefined;
  if (status.download !== undefined) return `Downloading ${Math.round(status.download * 100)}%`;
  if (status.approval) return APPROVAL_BADGES[status.approval];
  return REQUEST_BADGES[status.state];
}

const KIND_NOUNS: Record<MediaKind, { plural: string; singular: string }> = {
  movie: { plural: 'movies', singular: 'movie' },
  series: { plural: 'series', singular: 'series' },
};

type RequestBlock = 'unavailable' | 'not-allowed' | 'limit-reached';

const BLOCK_MESSAGES: Record<RequestBlock, (kind: MediaKind) => string> = {
  unavailable: () => "Couldn't load requests. Try again later.",
  'not-allowed': (kind) => `You don't have permission to request ${KIND_NOUNS[kind].plural}.`,
  'limit-reached': (kind) => `You've reached your ${KIND_NOUNS[kind].singular} request limit.`,
};

function allowanceBlock(allowance: RequestAllowance): RequestBlock | undefined {
  if (!allowance.allowed) return 'not-allowed';
  if (allowance.quota?.remaining === 0) return 'limit-reached';
  return undefined;
}

function requestBlock(account: Settled<RequestAccount>, kind: MediaKind) {
  return account.ok ? allowanceBlock(account.value[kind]) : 'unavailable';
}

export function useRequestAllowance(kind: () => MediaKind) {
  const account = createMemo(() => settle(getRequestAccount(), 'request-account'));
  const block = createMemo(() => requestBlock(account(), kind()));

  return {
    blocked: () => block() !== undefined,
    blockedReason: () => {
      const reason = block();
      return reason && BLOCK_MESSAGES[reason](kind());
    },
    remaining: () => settledValue(account())?.[kind()].quota?.remaining,
  };
}

export function useRequestMedia() {
  const [pending, setPending] = createSignal(false);
  const [error, setError] = createSignal<string>();

  const submit = async (kind: MediaKind, tmdbId: string, seasons: number[] = []) => {
    setPending(true);
    setError(undefined);
    try {
      await requestMedia(kind, tmdbId, seasons);
      revalidate([
        getCatalogDetails.key,
        getCatalogSeasons.key,
        getRequestAccount.key,
        getRecentRequests.key,
      ]);
      return true;
    } catch (cause) {
      setError(errorMessage(cause));
      return false;
    } finally {
      setPending(false);
    }
  };

  return { pending, error, submit, clearError: () => setError(undefined) };
}
