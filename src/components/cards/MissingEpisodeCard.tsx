import { Show } from 'solid-js';

import type { CatalogEpisode } from '@/domain/request';
import { formatDate, localDateMs } from '@/utils/format';
import Badge from '@/components/ui/Badge';
import ImageFrame from '@/components/ui/ImageFrame';

function hasAired(airDate: string | undefined): boolean {
  const ms = localDateMs(airDate);
  return ms === undefined || ms <= Date.now();
}

export default function MissingEpisodeCard(props: { episode: CatalogEpisode }) {
  const label = () =>
    hasAired(props.episode.airDate)
      ? 'Not in library'
      : `Airs ${formatDate(props.episode.airDate)}`;

  return (
    <article aria-disabled="true" class="cursor-default select-none">
      <div class="relative">
        <ImageFrame src={props.episode.thumbUrl} class="aspect-video opacity-40 grayscale" />
        <Badge class="absolute top-2 right-2">{label()}</Badge>
      </div>
      <h3 class="mt-2 truncate text-sm font-medium text-neutral-500">
        <span class="text-neutral-600">{props.episode.number}. </span>
        {props.episode.title}
      </h3>
      <Show when={props.episode.overview}>
        {(overview) => <p class="mt-1 line-clamp-4 text-xs text-neutral-600">{overview()}</p>}
      </Show>
    </article>
  );
}
