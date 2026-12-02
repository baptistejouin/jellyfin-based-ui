import { Title } from '@solidjs/meta';
import type { ParentProps } from 'solid-js';

import type { MediaDetails } from '../domain/media';
import DetailHero from './DetailHero';
import DetailsPanel from './DetailsPanel';
import DetailTabs from './DetailTabs';
import ItemActions from './ItemActions';

export default function DetailPage(props: ParentProps<{ details: MediaDetails }>) {
  return (
    <main class="page-narrow -mt-(--header-height) pb-12">
      <Title>{props.details.title} · Jellyfin</Title>
      <DetailHero details={props.details}>
        <ItemActions details={props.details} />
      </DetailHero>
      <div class="page-x mt-12 space-y-10 sm:mt-4">
        {props.children}
        <DetailTabs details={props.details}>
          <DetailsPanel details={props.details} />
        </DetailTabs>
      </div>
    </main>
  );
}
