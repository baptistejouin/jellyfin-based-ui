import { For, Show } from 'solid-js';

import type { ExternalLink, MediaDetails } from '../domain/media';
import { formatDate, formatDuration, formatLanguage } from '../lib/format';
import Chips from './Chips';
import FactList, { Fact } from './FactList';

function LinkList(props: { links: ExternalLink[] }) {
  return (
    <Show when={props.links.length > 0}>
      <ul class="flex flex-wrap gap-2">
        <For each={props.links} keyed={(link) => link.url}>
          {(link) => (
            <li>
              <a
                href={link().url}
                target="_blank"
                rel="noopener noreferrer"
                class="rounded-full px-3 py-1 text-xs ring-1 ring-neutral-700 transition hover:ring-neutral-400"
              >
                {link().name}
              </a>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}

export default function DetailsPanel(props: { details: MediaDetails }) {
  const originalTitle = () =>
    props.details.originalTitle !== props.details.title ? props.details.originalTitle : undefined;

  return (
    <FactList>
      <Fact label="Genres">
        <Chips values={props.details.genres} />
      </Fact>
      <Fact label={props.details.kind === 'series' ? 'First aired' : 'Release date'}>
        {formatDate(props.details.releaseDate)}
      </Fact>
      <Fact label="Last aired">{formatDate(props.details.endDate)}</Fact>
      <Fact label="Status">{props.details.status}</Fact>
      <Fact label="Runtime">{formatDuration(props.details.runtimeMinutes)}</Fact>
      <Fact label="Rating">{props.details.officialRating}</Fact>
      <Fact label="Original title">{originalTitle()}</Fact>
      <Fact label="Original language">{formatLanguage(props.details.originalLanguage)}</Fact>
      <Fact label={props.details.studios.length > 1 ? 'Studios' : 'Studio'}>
        {props.details.studios.join(', ')}
      </Fact>
      <Fact label="Tags">
        <Chips values={props.details.tags} />
      </Fact>
      <Fact label="Links">
        <LinkList links={props.details.links} />
      </Fact>
    </FactList>
  );
}
