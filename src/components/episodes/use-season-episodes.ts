import { useSearchParams } from '@solidjs/router';
import { createMemo } from 'solid-js';

import {
  type EpisodeSlot,
  mergeEpisodes,
  mergeSeasons,
  type SeasonTab,
} from '@/components/episodes/episodes';
import { optional, settle, settledValue } from '@/utils/errors';
import {
  getCatalogEpisodes,
  getCatalogSeasons,
  getEpisodes,
  getNextUp,
  getSeasons,
} from '@/lib/queries';

export function useSeasonEpisodes(seriesId: () => string, tmdbId: () => string | undefined) {
  const [searchParams] = useSearchParams<{ season?: string }>();

  const librarySeasons = createMemo(() => getSeasons(seriesId()));
  const catalogSeasons = createMemo(() => {
    const id = tmdbId();
    return id ? settle(getCatalogSeasons(id), 'catalog-seasons') : undefined;
  });
  const nextUp = createMemo(() => optional(getNextUp(seriesId()), 'next-up'));
  const libraryTabs = createMemo(() => mergeSeasons(librarySeasons(), undefined));
  const tabs = createMemo(() => mergeSeasons(librarySeasons(), settledValue(catalogSeasons())));
  const hasSeasons = () => libraryTabs().length > 0 || tabs().length > 0;

  const selected = createMemo((): SeasonTab | undefined => {
    const library = libraryTabs();
    const param = searchParams.season;
    const byParam = (list: SeasonTab[]) => list.find((tab) => tab.param === param);
    const requested = param ? (byParam(library) ?? byParam(tabs())) : undefined;
    if (requested) return requested;
    if (library.length === 0) return tabs()[0];
    return (
      library.find((tab) => tab.library?.id === nextUp()?.seasonId) ??
      library.find((tab) => (tab.library?.unplayedCount ?? 0) > 0) ??
      library[0]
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
    return settle(getCatalogEpisodes(id, number), 'catalog-episodes');
  });
  const librarySlots = createMemo(() => mergeEpisodes(libraryEpisodes(), undefined));
  const slots = createMemo(() => mergeEpisodes(libraryEpisodes(), settledValue(catalogEpisodes())));
  const catalogError = () => catalogSeasons()?.ok === false || catalogEpisodes()?.ok === false;

  const startIn = (list: EpisodeSlot[]) => {
    const nextId = nextUp()?.id;
    return {
      key: `${seriesId()}:${selected()?.param}`,
      index: Math.max(
        0,
        list.findIndex((slot) => slot.episode?.id === nextId),
      ),
    };
  };

  return {
    hasSeasons,
    libraryTabs,
    tabs,
    selected,
    librarySlots,
    slots,
    startIn,
    catalogError,
  };
}
