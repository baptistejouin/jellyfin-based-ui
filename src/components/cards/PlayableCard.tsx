import Check from '@lucide/solid/icons/check';
import Play from '@lucide/solid/icons/play';
import X from '@lucide/solid/icons/x';
import { Show, type ParentProps } from 'solid-js';

import { setPlayed } from '@/lib/mutations';
import { useOptimisticToggle } from '@/lib/optimistic-toggle';
import { playHref } from '@/lib/routes';
import { badgeClass } from '@/components/ui/Badge';
import ImageFrame from '@/components/ui/ImageFrame';
import ProgressBar from '@/components/ui/ProgressBar';

export default function PlayableCard(
  props: ParentProps<{
    id: string;
    title: string;
    imageUrl?: string;
    imageBlurhash?: string;
    progress: number;
    played: boolean;
    remaining?: string;
    href?: string;
    removeLabel?: string;
    onRemove?: () => void;
  }>,
) {
  const played = useOptimisticToggle(
    () => props.played,
    (next) => setPlayed(props.id, next),
    "Couldn't update watched status",
  );

  return (
    <article class="group">
      <ImageFrame
        src={props.imageUrl}
        blurhash={props.imageBlurhash}
        class="aspect-video"
        interactive
      >
        <Show
          when={props.href}
          fallback={
            <a
              href={playHref(props)}
              aria-label={`Play ${props.title}`}
              class="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition outline-none group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:bg-transparent pointer-coarse:opacity-100"
            >
              <span class="grid size-12 place-items-center rounded-full bg-white text-neutral-950 pointer-coarse:size-10 pointer-coarse:bg-white/90 pointer-coarse:shadow-lg">
                <Play class="size-5 translate-x-px fill-current" aria-hidden="true" />
              </span>
            </a>
          }
        >
          {(href) => (
            <>
              <a
                href={href()}
                tabindex="-1"
                aria-label={props.title}
                class="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent outline-none"
              />
              <a
                href={playHref(props)}
                aria-label={`Play ${props.title}`}
                class="absolute bottom-3 left-3 grid size-10 place-items-center rounded-full bg-white text-neutral-950 transition outline-none hover:scale-110 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <Play class="size-5 translate-x-px fill-current" aria-hidden="true" />
              </a>
            </>
          )}
        </Show>
        <Show when={props.remaining}>
          {(remaining) => (
            <span class="pointer-events-none absolute right-3 bottom-4 text-xs font-semibold text-white drop-shadow">
              {remaining()}
            </span>
          )}
        </Show>
        <Show when={props.progress > 0 && !played.value()}>
          <ProgressBar value={props.progress} />
        </Show>
        <Show when={props.onRemove}>
          {(onRemove) => (
            <button
              type="button"
              aria-label={props.removeLabel ?? 'Remove'}
              title={props.removeLabel ?? 'Remove'}
              class={[
                badgeClass,
                'absolute top-2 left-2 opacity-0 transition group-hover:opacity-100 hover:bg-neutral-700/70 focus-visible:opacity-100 pointer-coarse:opacity-100',
              ]}
              onClick={() => onRemove()()}
            >
              <X class="size-3.5" stroke-width={3} aria-hidden="true" />
            </button>
          )}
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
