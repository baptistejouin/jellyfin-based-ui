import { revalidate } from '@solidjs/router';
import { createSignal } from 'solid-js';

import type { MediaKind } from '@/domain/media';
import { errorMessage } from './errors';
import { requestMedia } from './mutations';
import { getCatalogDetails, getCatalogSeasons } from './queries';

export function useRequestMedia() {
  const [pending, setPending] = createSignal(false);
  const [error, setError] = createSignal<string>();

  const submit = async (kind: MediaKind, tmdbId: string, seasons: number[] = []) => {
    setPending(true);
    setError(undefined);
    try {
      await requestMedia(kind, tmdbId, seasons);
      revalidate([getCatalogDetails.key, getCatalogSeasons.key]);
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
