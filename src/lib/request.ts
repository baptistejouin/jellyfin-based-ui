import { revalidate } from '@solidjs/router';
import { createMemo, createSignal } from 'solid-js';

import type { MediaKind } from '@/domain/media';
import type { RequestAllowance } from '@/domain/request';
import { errorMessage, optional } from './errors';
import { requestMedia } from './mutations';
import {
  getCatalogDetails,
  getCatalogSeasons,
  getRecentRequests,
  getRequestAccount,
} from './queries';

const KIND_NOUNS: Record<MediaKind, { plural: string; singular: string }> = {
  movie: { plural: 'movies', singular: 'movie' },
  series: { plural: 'series', singular: 'series' },
};

function blockedReason(allowance: RequestAllowance | undefined, kind: MediaKind) {
  if (!allowance) return undefined;
  if (!allowance.allowed) return `You don't have permission to request ${KIND_NOUNS[kind].plural}.`;
  if (allowance.quota?.remaining === 0) {
    return `You've reached your ${KIND_NOUNS[kind].singular} request limit.`;
  }
  return undefined;
}

export function useRequestAllowance(kind: () => MediaKind) {
  const account = createMemo(() => optional(getRequestAccount(), 'request-account'));
  const allowance = () => account()?.[kind()];

  return {
    blockedReason: () => blockedReason(allowance(), kind()),
    remaining: () => allowance()?.quota?.remaining,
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
