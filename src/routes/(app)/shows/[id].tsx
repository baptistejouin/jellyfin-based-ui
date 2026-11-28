import { useParams } from '@solidjs/router';
import { createMemo } from 'solid-js';

import DetailPage from '../../../components/DetailPage';
import SeasonEpisodes from '../../../components/SeasonEpisodes';
import { getItemDetails } from '../../../lib/queries';

export default function ShowDetail() {
  const params = useParams<{ id: string }>();
  const details = createMemo(() => getItemDetails(params.id));

  return (
    <DetailPage details={details()}>
      <SeasonEpisodes seriesId={params.id} />
    </DetailPage>
  );
}
