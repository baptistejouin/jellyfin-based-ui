import { createMemo, Loading, Show } from 'solid-js';

import type { SeasonAvailability } from '@/domain/request';
import { optional } from '@/lib/errors';
import { getCatalogSeasons, getSeasons } from '@/lib/queries';
import SeasonRequestButton from './SeasonRequestButton';

function MissingSeasons(props: { tmdbId: string; seriesId: string; title: string }) {
  const catalogSeasons = createMemo(
    async () => (await optional(getCatalogSeasons(props.tmdbId), 'season-request')) ?? [],
  );
  const librarySeasons = createMemo(
    async () => (await optional(getSeasons(props.seriesId), 'season-request')) ?? [],
  );

  const seasons = createMemo((): SeasonAvailability[] => {
    const owned = new Set(librarySeasons().map((season) => season.number));
    return catalogSeasons().map((season) =>
      season.state === 'requestable' && owned.has(season.number)
        ? { ...season, state: 'partial' }
        : season,
    );
  });

  return (
    <Show when={seasons().some((season) => season.state === 'requestable')}>
      <SeasonRequestButton
        tmdbId={props.tmdbId}
        title={props.title}
        seasons={seasons()}
        label="More seasons"
        variant="secondary"
      />
    </Show>
  );
}

export default function LibrarySeasonRequest(props: {
  tmdbId: string;
  seriesId: string;
  title: string;
}) {
  return (
    <Loading fallback={null}>
      <MissingSeasons tmdbId={props.tmdbId} seriesId={props.seriesId} title={props.title} />
    </Loading>
  );
}
