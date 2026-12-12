import { defineFileRoute } from '@solidjs/router/fs';
import { useParams } from '@solidjs/router';
import { createMemo } from 'solid-js';

import DetailPage from '@/components/detail/DetailPage';
import RequestActions from '@/components/request/RequestActions';
import { getCatalogDetails, getCatalogSeasons, getRequestAccount } from '@/lib/queries';

export const route = defineFileRoute('/tmdb/shows/:id', {
  preload: ({ params }) => {
    void getCatalogDetails('series', params.id);
    void getCatalogSeasons(params.id);
    void getRequestAccount();
  },
});

export default function CatalogShow() {
  const params = useParams<{ id: string }>();
  const details = createMemo(() => getCatalogDetails('series', params.id));
  const seasons = createMemo(() => getCatalogSeasons(params.id));

  return (
    <DetailPage
      details={details()}
      actions={<RequestActions details={details()} seasons={seasons()} />}
    />
  );
}
