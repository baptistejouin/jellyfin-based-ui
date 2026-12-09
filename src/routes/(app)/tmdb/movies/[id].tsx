import { useParams } from '@solidjs/router';
import { createMemo } from 'solid-js';

import DetailPage from '@/components/detail/DetailPage';
import RequestActions from '@/components/request/RequestActions';
import { getCatalogDetails } from '@/lib/queries';

export default function CatalogMovie() {
  const params = useParams<{ id: string }>();
  const details = createMemo(() => getCatalogDetails('movie', params.id));

  return <DetailPage details={details()} actions={<RequestActions details={details()} />} />;
}
