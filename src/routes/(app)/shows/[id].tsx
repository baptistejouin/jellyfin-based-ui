import { useParams } from '@solidjs/router';
import { createMemo, Show } from 'solid-js';

import DetailPage from '@/components/detail/DetailPage';
import ItemActions from '@/components/detail/ItemActions';
import LibrarySeasonRequest from '@/components/request/LibrarySeasonRequest';
import SeasonEpisodes from '@/components/episodes/SeasonEpisodes';
import { getItemDetails } from '@/lib/queries';

export default function ShowDetail() {
  const params = useParams<{ id: string }>();
  const details = createMemo(() => getItemDetails(params.id));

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
