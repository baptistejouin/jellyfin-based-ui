import { defineFileRoute } from '@solidjs/router/fs';
import { useParams } from '@solidjs/router';
import { createMemo } from 'solid-js';

import DetailPage from '@/components/detail/DetailPage';
import ItemActions from '@/components/detail/ItemActions';
import { getLocalizedItemDetails } from '@/lib/localized-details';

export const route = defineFileRoute('/movies/:id', {
  preload: ({ params }) => {
    void getLocalizedItemDetails(params.id);
  },
});

export default function MovieDetail() {
  const params = useParams<{ id: string }>();
  const details = createMemo(() => getLocalizedItemDetails(params.id));

  return <DetailPage details={details()} actions={<ItemActions details={details()} />} />;
}
