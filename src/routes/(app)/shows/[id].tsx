import { defineFileRoute } from '@solidjs/router/fs';
import { useParams, useSearchParams } from '@solidjs/router';
import { createMemo, Show } from 'solid-js';

import DetailPage from '@/components/detail/DetailPage';
import ItemActions from '@/components/detail/ItemActions';
import LibrarySeasonRequest from '@/components/request/LibrarySeasonRequest';
import RequestActions from '@/components/request/RequestActions';
import SeasonEpisodes from '@/components/episodes/SeasonEpisodes';
import { getLocalizedItemDetails } from '@/lib/localized-details';
import {
  getCatalogDetails,
  getCatalogSeasons,
  getItemDetails,
  getNextUp,
  getSeasons,
  getRequestAccount,
} from '@/lib/queries';

export const route = defineFileRoute('/shows/:id', {
  preload: ({ params, location }) => {
    void getRequestAccount();
    if (location.query.source === 'catalog') {
      void getCatalogDetails('series', params.id);
      void getCatalogSeasons(params.id);
      return;
    }
    void getLocalizedItemDetails(params.id);
    void getItemDetails(params.id)
      .then((details) => (details.tmdbId ? getCatalogSeasons(details.tmdbId) : undefined))
      .catch(() => {});
    void getSeasons(params.id);
    void getNextUp(params.id);
  },
});

function LibraryShow(props: { id: string }) {
  const details = createMemo(() => getLocalizedItemDetails(props.id));

  return (
    <DetailPage
      details={details()}
      actions={
        <ItemActions details={details()}>
          <Show when={details().tmdbId}>
            {(tmdbId) => (
              <LibrarySeasonRequest
                tmdbId={tmdbId()}
                seriesId={props.id}
                title={details().title}
              />
            )}
          </Show>
        </ItemActions>
      }
    >
      <SeasonEpisodes seriesId={props.id} tmdbId={details().tmdbId} />
    </DetailPage>
  );
}

function CatalogShow(props: { id: string }) {
  const details = createMemo(() => getCatalogDetails('series', props.id));
  const seasons = createMemo(() => getCatalogSeasons(props.id));

  return (
    <DetailPage
      details={details()}
      actions={<RequestActions details={details()} seasons={seasons()} />}
    />
  );
}

export default function ShowDetail() {
  const params = useParams<{ id: string }>();
  const [searchParams] = useSearchParams<{ source?: string }>();

  return (
    <Show when={searchParams.source === 'catalog'} fallback={<LibraryShow id={params.id} />}>
      <CatalogShow id={params.id} />
    </Show>
  );
}
