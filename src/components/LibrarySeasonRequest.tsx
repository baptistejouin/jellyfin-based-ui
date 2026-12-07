import { createMemo, Errored, Loading, Show } from 'solid-js';

import type { SeasonAvailability } from '@/domain/request';
import { useReportError } from '@/lib/errors';
import { getCatalogSeasons, getSeasons } from '@/lib/queries';
import SeasonRequestButton from './SeasonRequestButton';

function QuietError(props: { error: unknown }) {
  useReportError('season-request', () => props.error);
  return null;
}

function MissingSeasons(props: { tmdbId: string; seriesId: string; title: string }) {
  const catalogSeasons = createMemo(() => getCatalogSeasons(props.tmdbId));
  const librarySeasons = createMemo(() => getSeasons(props.seriesId));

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
    <Errored fallback={(error) => <QuietError error={error()} />}>
      <Loading fallback={null}>
        <MissingSeasons tmdbId={props.tmdbId} seriesId={props.seriesId} title={props.title} />
      </Loading>
    </Errored>
  );
}
