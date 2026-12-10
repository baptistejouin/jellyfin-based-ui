import { useSearchParams } from '@solidjs/router';
import { createMemo } from 'solid-js';

import { mergeEpisodes, mergeSeasons } from '@/lib/episodes';
import { optional } from '@/lib/errors';
import {
  getCatalogEpisodes,
  getCatalogSeasons,
  getEpisodes,
  getNextEpisode,
  getSeasons,
} from '@/lib/queries';

export function useSeasonEpisodes(seriesId: () => string, tmdbId: () => string | undefined) {
  const [searchParams] = useSearchParams<{ season?: string }>();

  const librarySeasons = createMemo(() => getSeasons(seriesId()));
  const catalogSeasons = createMemo(() => {
    const id = tmdbId();
    return id ? optional(getCatalogSeasons(id), 'catalog-seasons') : undefined;
  });
  const nextEpisode = createMemo(() => optional(getNextEpisode(seriesId()), 'next-episode'));
  const tabs = createMemo(() => mergeSeasons(librarySeasons(), catalogSeasons()));

  const selected = createMemo(() => {
    const all = tabs();
    return (
      all.find((tab) => tab.param === searchParams.season) ??
      all.find((tab) => tab.library && tab.library.id === nextEpisode()?.seasonId) ??
      all.find((tab) => tab.library && tab.library.unplayedCount > 0) ??
      all.find((tab) => tab.library) ??
      all[0]
    );
  });

  const libraryEpisodes = createMemo(() => {
    const season = selected()?.library;
    return season ? getEpisodes(seriesId(), season.id) : [];
  });
  const catalogEpisodes = createMemo(() => {
    const id = tmdbId();
    const tab = selected();
    const number = tab?.number;
    if (!id || !number || tab.param !== String(number)) return undefined;
    return optional(getCatalogEpisodes(id, number), 'catalog-episodes');
  });
  const slots = createMemo(() => mergeEpisodes(libraryEpisodes(), catalogEpisodes()));

  const start = createMemo(() => {
    const nextId = nextEpisode()?.id;
    return {
      key: `${seriesId()}:${selected()?.param}`,
      index: Math.max(
        0,
        slots().findIndex((slot) => slot.episode?.id === nextId),
      ),
    };
  });

  return { tabs, selected, slots, start };
}
