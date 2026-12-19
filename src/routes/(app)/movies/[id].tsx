import { defineFileRoute } from '@solidjs/router/fs';
import { useParams, useSearchParams } from '@solidjs/router';
import { createMemo, Show } from 'solid-js';

import DetailPage from '@/components/detail/DetailPage';
import ItemActions from '@/components/detail/ItemActions';
import RequestActions from '@/components/request/RequestActions';
import { getLocalizedItemDetails } from '@/lib/localized-details';
import { getCatalogDetails, getRequestAccount } from '@/lib/queries';

export const route = defineFileRoute('/movies/:id', {
  preload: ({ params, location }) => {
    if (location.query.source === 'catalog') {
      void getCatalogDetails('movie', params.id);
      void getRequestAccount();
      return;
    }
    void getLocalizedItemDetails(params.id);
  },
});

function LibraryMovie(props: { id: string }) {
  const details = createMemo(() => getLocalizedItemDetails(props.id));

  return <DetailPage details={details()} actions={<ItemActions details={details()} />} />;
}

function CatalogMovie(props: { id: string }) {
  const details = createMemo(() => getCatalogDetails('movie', props.id));

  return <DetailPage details={details()} actions={<RequestActions details={details()} />} />;
}

export default function MovieDetail() {
  const params = useParams<{ id: string }>();
  const [searchParams] = useSearchParams<{ source?: string }>();

  return (
    <Show when={searchParams.source === 'catalog'} fallback={<LibraryMovie id={params.id} />}>
      <CatalogMovie id={params.id} />
    </Show>
  );
}
