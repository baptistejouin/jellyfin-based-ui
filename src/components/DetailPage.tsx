import { Title } from '@solidjs/meta';
import type { JSX } from '@solidjs/web';
import type { ParentProps } from 'solid-js';

import type { LibraryDetails, MediaDetails } from '@/domain/media';
import { useCatalogExtras } from '@/lib/credits';
import DetailHero from './DetailHero';
import DetailsPanel from './DetailsPanel';
import DetailTabs from './DetailTabs';

export default function DetailPage(
  props: ParentProps<{ details: LibraryDetails | MediaDetails; actions: JSX.Element }>,
) {
  const extras = useCatalogExtras(() => props.details);

  return (
    <main class="page-narrow -mt-(--header-height) pb-12">
      <Title>{props.details.title} · Jellyfin</Title>
      <DetailHero details={props.details} crew={extras().crew}>
        {props.actions}
      </DetailHero>
      <div class="page-x mt-12 space-y-16 sm:mt-8">
        {props.children}
        <DetailTabs itemId={props.details.id} extras={extras()} technical={props.details.technical}>
          <DetailsPanel details={props.details} budget={extras().budget} />
        </DetailTabs>
      </div>
    </main>
  );
}
