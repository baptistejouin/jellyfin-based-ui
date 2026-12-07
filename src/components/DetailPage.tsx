import { Title } from '@solidjs/meta';
import type { JSX } from '@solidjs/web';
import type { ParentProps } from 'solid-js';

import type { MediaDetails } from '@/domain/media';
import DetailHero from './DetailHero';
import DetailsPanel from './DetailsPanel';
import DetailTabs from './DetailTabs';

export default function DetailPage(
  props: ParentProps<{ details: MediaDetails; actions: JSX.Element }>,
) {
  return (
    <main class="page-narrow -mt-(--header-height) pb-12">
      <Title>{props.details.title} · Jellyfin</Title>
      <DetailHero details={props.details}>{props.actions}</DetailHero>
      <div class="page-x mt-12 space-y-16 sm:mt-8">
        {props.children}
        <DetailTabs details={props.details}>
          <DetailsPanel details={props.details} />
        </DetailTabs>
      </div>
    </main>
  );
}
