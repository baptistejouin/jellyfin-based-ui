import Check from '@lucide/solid/icons/check';
import Play from '@lucide/solid/icons/play';
import { Show } from 'solid-js';

import type { Episode } from '../domain/media';
import { formatDuration } from '../lib/format';
import { useOptimisticToggle } from '../lib/optimistic-toggle';
import * as mutations from '../lib/mutations';
import { playHref } from '../lib/routes';
import { badgeClass } from './ui/Badge';
import ImageFrame from './ui/ImageFrame';
import ProgressBar from './ui/ProgressBar';

export default function EpisodeCard(props: { episode: Episode }) {
  const played = useOptimisticToggle(
    () => props.episode.userState.played,
    (next) => mutations.setPlayed(props.episode.id, next),
  );

  return (
    <article class="group">
      <ImageFrame src={props.episode.thumbUrl} class="aspect-video" interactive>
        <a
          href={playHref(props.episode)}
          aria-label={`Play ${props.episode.title}`}
          class="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition outline-none group-hover:opacity-100 focus-visible:opacity-100"
        >
          <span class="grid size-12 place-items-center rounded-full bg-white text-neutral-950">
            <Play class="size-5 translate-x-px fill-current" aria-hidden="true" />
          </span>
        </a>
        <Show when={props.episode.userState.progress > 0 && !played.value()}>
          <ProgressBar value={props.episode.userState.progress} />
        </Show>
        <button
          type="button"
          aria-pressed={played.value() ? 'true' : 'false'}
          aria-label={played.value() ? 'Mark as unwatched' : 'Mark as watched'}
          disabled={played.pending()}
          class={[
            badgeClass,
            'absolute top-2 right-2 transition hover:bg-neutral-700/70',
            {
              'opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100':
                !played.value(),
            },
          ]}
          onClick={() => played.toggle()}
        >
          <Check class="size-3.5" stroke-width={3} aria-hidden="true" />
          {played.value() ? 'Watched' : 'Mark watched'}
        </button>
      </ImageFrame>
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
