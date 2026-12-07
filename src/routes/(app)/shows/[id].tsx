import { useParams } from '@solidjs/router';
import { createMemo, Show } from 'solid-js';

import DetailPage from '@/components/DetailPage';
import ItemActions from '@/components/ItemActions';
import LibrarySeasonRequest from '@/components/LibrarySeasonRequest';
import SeasonEpisodes from '@/components/SeasonEpisodes';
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
