import { defineFileRoute } from '@solidjs/router/fs';
import { useParams } from '@solidjs/router';
import { createMemo, Show } from 'solid-js';

import DetailPage from '@/components/detail/DetailPage';
import ItemActions from '@/components/detail/ItemActions';
import LibrarySeasonRequest from '@/components/request/LibrarySeasonRequest';
import SeasonEpisodes from '@/components/episodes/SeasonEpisodes';
import { getLocalizedItemDetails } from '@/lib/localized-details';
import {
  getCatalogSeasons,
  getItemDetails,
  getNextUp,
  getSeasons,
  getRequestAccount,
} from '@/lib/queries';

export const route = defineFileRoute('/shows/:id', {
  preload: ({ params }) => {
    void getLocalizedItemDetails(params.id);
    void getItemDetails(params.id)
      .then((details) => (details.tmdbId ? getCatalogSeasons(details.tmdbId) : undefined))
      .catch(() => {});
    void getSeasons(params.id);
    void getNextUp(params.id);
    void getRequestAccount();
  },
});

export default function ShowDetail() {
  const params = useParams<{ id: string }>();
  const details = createMemo(() => getLocalizedItemDetails(params.id));

  return (
    <DetailPage
      details={details()}
      actions={
        <ItemActions details={details()}>
          <Show when={details().tmdbId}>
            {(tmdbId) => (
              <LibrarySeasonRequest
                tmdbId={tmdbId()}
                seriesId={params.id}
                title={details().title}
              />
            )}
          </Show>
        </ItemActions>
      }
    >
      <SeasonEpisodes seriesId={params.id} tmdbId={details().tmdbId} />
    </DetailPage>
  );
}
