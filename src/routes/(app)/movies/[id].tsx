import { useParams } from '@solidjs/router';
import { createMemo } from 'solid-js';

import DetailPage from '@/components/detail/DetailPage';
import ItemActions from '@/components/detail/ItemActions';
import { getItemDetails } from '@/lib/queries';

export default function MovieDetail() {
  const params = useParams<{ id: string }>();
  const details = createMemo(() => getItemDetails(params.id));

  return <DetailPage details={details()} actions={<ItemActions details={details()} />} />;
}
