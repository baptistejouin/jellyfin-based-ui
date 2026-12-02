import Check from '@lucide/solid/icons/check';
import Play from '@lucide/solid/icons/play';
import { Show, type ParentProps } from 'solid-js';

import * as mutations from '../lib/mutations';
import { useOptimisticToggle } from '../lib/optimistic-toggle';
import { playHref } from '../lib/routes';
import { badgeClass } from './ui/Badge';
import ImageFrame from './ui/ImageFrame';
import ProgressBar from './ui/ProgressBar';

export default function PlayableCard(
  props: ParentProps<{
    id: string;
    title: string;
    imageUrl?: string;
    progress: number;
    played: boolean;
  }>,
) {
  const played = useOptimisticToggle(
    () => props.played,
    (next) => mutations.setPlayed(props.id, next),
  );

  return (
    <article class="group">
      <ImageFrame src={props.imageUrl} class="aspect-video" interactive>
        <a
          href={playHref(props)}
          aria-label={`Play ${props.title}`}
          class="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition outline-none group-hover:opacity-100 focus-visible:opacity-100"
        >
          <span class="grid size-12 place-items-center rounded-full bg-white text-neutral-950">
            <Play class="size-5 translate-x-px fill-current" aria-hidden="true" />
          </span>
        </a>
        <Show when={props.progress > 0 && !played.value()}>
          <ProgressBar value={props.progress} />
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
      {props.children}
    </article>
  );
}
