import { Show } from 'solid-js';

import type { MediaDetails } from '../domain/media';
import CastPanel from './CastPanel';
import CrewPanel from './CrewPanel';
import DetailsPanel from './DetailsPanel';
import MediaPanel from './MediaPanel';
import Tabs, { Tab } from './ui/Tabs';

export default function DetailTabs(props: { details: MediaDetails }) {
  return (
    <Tabs label="About">
      <Show when={props.details.cast.length > 0}>
        <Tab id="cast" label="Cast">
          <CastPanel cast={props.details.cast} moreHref={props.details.fullCreditsUrl} />
        </Tab>
      </Show>
      <Show when={props.details.crew.length > 0}>
        <Tab id="crew" label="Crew">
          <CrewPanel crew={props.details.crew} moreHref={props.details.fullCreditsUrl} />
        </Tab>
      </Show>
      <Tab id="details" label="Details">
        <DetailsPanel details={props.details} />
      </Tab>
      <Show when={props.details.technical}>
        {(technical) => (
          <Tab id="media" label="Media">
            <MediaPanel technical={technical()} />
          </Tab>
        )}
      </Show>
    </Tabs>
  );
}
