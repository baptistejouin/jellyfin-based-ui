import Check from '@lucide/solid/icons/check';
import { Show } from 'solid-js';

import type { Episode } from '../domain/media';
import { formatDuration } from '../lib/format';
import { useOptimisticToggle } from '../lib/optimistic-toggle';
import * as jellyfin from '../services/jellyfin';
import ToggleButton from './ToggleButton';

export default function EpisodeCard(props: { episode: Episode }) {
  const played = useOptimisticToggle(
    () => props.episode.userState.played,
    (next) => jellyfin.setPlayed(props.episode.id, next),
  );

  return (
    <article class="group">
      <div class="relative aspect-video overflow-hidden rounded-lg bg-neutral-900">
        <Show when={props.episode.thumbUrl}>
          {(url) => <img src={url()} alt="" loading="lazy" class="size-full object-cover" />}
        </Show>
        <Show when={props.episode.userState.progress > 0 && !played.value()}>
          <div class="absolute inset-x-0 bottom-0 h-1 bg-white/20">
            <div
              class="h-full bg-white"
              style={{ width: `${props.episode.userState.progress * 100}%` }}
            />
          </div>
        </Show>
        <div class="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-white/5 ring-inset" />
        <ToggleButton
          class="absolute top-2 right-2 size-8 bg-neutral-950/60 text-neutral-200 hover:text-white"
          pressed={played.value()}
          disabled={played.pending()}
          label="Mark as watched"
          pressedLabel="Mark as unwatched"
          onToggle={() => played.toggle()}
        >
          <Check class="size-4" aria-hidden="true" />
        </ToggleButton>
      </div>
      <h3 class="mt-2 truncate text-sm font-medium text-neutral-100">
        <Show when={props.episode.number}>
          {(number) => <span class="text-neutral-500">{number()}. </span>}
        </Show>
        {props.episode.title}
      </h3>
      <Show when={formatDuration(props.episode.runtimeMinutes)}>
        {(runtime) => <p class="text-xs text-neutral-500">{runtime()}</p>}
      </Show>
      <Show when={props.episode.overview}>
        {(overview) => <p class="mt-1 line-clamp-2 text-xs text-neutral-400">{overview()}</p>}
      </Show>
    </article>
  );
}
