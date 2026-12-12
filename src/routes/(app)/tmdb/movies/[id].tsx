import { defineFileRoute } from '@solidjs/router/fs';
import { useParams } from '@solidjs/router';
import { createMemo } from 'solid-js';

import DetailPage from '@/components/detail/DetailPage';
import RequestActions from '@/components/request/RequestActions';
import { getCatalogDetails, getRequestAccount } from '@/lib/queries';

export const route = defineFileRoute('/tmdb/movies/:id', {
  preload: ({ params }) => {
    void getCatalogDetails('movie', params.id);
    void getRequestAccount();
  },
});

export default function CatalogMovie() {
  const params = useParams<{ id: string }>();
  const details = createMemo(() => getCatalogDetails('movie', params.id));

  return <DetailPage details={details()} actions={<RequestActions details={details()} />} />;
}
