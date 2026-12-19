import { revalidate } from '@solidjs/router';
import { createMemo, Errored, Loading, Show } from 'solid-js';

import SectionError from '@/components/layout/SectionError';
import type { SeasonAvailability } from '@/domain/request';
import { optional } from '@/utils/errors';
import { getCatalogSeasons, getSeasons } from '@/lib/queries';
import SeasonRequestButton from './SeasonRequestButton';

function MissingSeasons(props: { tmdbId: string; seriesId: string; title: string }) {
  const catalogSeasons = createMemo(() => getCatalogSeasons(props.tmdbId));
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
    <Errored
      fallback={(error, reset) => (
        <SectionError
          error={error()}
          message="Couldn't load requests."
          onRetry={() => {
            revalidate(getCatalogSeasons.key);
            reset();
          }}
        />
      )}
    >
      <Loading fallback={null}>
        <MissingSeasons tmdbId={props.tmdbId} seriesId={props.seriesId} title={props.title} />
      </Loading>
    </Errored>
  );
}
