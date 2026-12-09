import { Loading, Show, type ParentProps } from 'solid-js';

import type { CatalogExtras, TechnicalInfo } from '@/domain/media';
import CastPanel from '@/components/credits/CastPanel';
import CrewPanel from '@/components/credits/CrewPanel';
import MediaPanel from './MediaPanel';
import Tabs, { Tab } from '@/components/ui/Tabs';

export default function DetailTabs(
  props: ParentProps<{ itemId: string; extras: CatalogExtras; technical?: TechnicalInfo }>,
) {
  return (
    <Loading fallback={<div class="skeleton h-48" />} on={props.itemId}>
      <Tabs label="About">
        <Show when={props.extras.cast.length > 0}>
          <Tab id="cast" label="Cast">
            <CastPanel cast={props.extras.cast} moreHref={props.extras.fullCreditsUrl} />
          </Tab>
        </Show>
        <Show when={props.extras.crew.length > 0}>
          <Tab id="crew" label="Crew">
            <CrewPanel crew={props.extras.crew} moreHref={props.extras.fullCreditsUrl} />
          </Tab>
        </Show>
        <Tab id="details" label="Details">
          {props.children}
        </Tab>
        <Show when={props.technical}>
          {(technical) => (
            <Tab id="media" label="Media">
              <MediaPanel technical={technical()} />
            </Tab>
          )}
        </Show>
      </Tabs>
    </Loading>
  );
}
