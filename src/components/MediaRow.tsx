import ChevronLeft from '@lucide/solid/icons/chevron-left';
import ChevronRight from '@lucide/solid/icons/chevron-right';
import { createSignal, For, onSettled, Show } from 'solid-js';

import type { MediaItem } from '../domain/media';
import BackdropCard from './BackdropCard';

const arrowClass =
  'pointer-events-auto grid size-10 place-items-center rounded-full bg-neutral-950/70 text-white opacity-0 ring-1 ring-white/10 backdrop-blur transition group-hover/row:opacity-100 hover:bg-neutral-800 focus-visible:opacity-100';

export default function MediaRow(props: { title: string; items: MediaItem[]; href?: string }) {
  const [canPrev, setCanPrev] = createSignal(false);
  const [canNext, setCanNext] = createSignal(false);
  let track: HTMLDivElement | undefined;

  const updateEdges = () => {
    if (!track) return;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  };

  onSettled(() => {
    updateEdges();
    const observer = new ResizeObserver(updateEdges);
    if (track) observer.observe(track);
    return () => observer.disconnect();
  });

  const page = (direction: 1 | -1) => {
    track?.scrollBy({ left: direction * track.clientWidth * 0.9, behavior: 'smooth' });
  };

  return (
    <section class="space-y-3">
      <div class="flex items-baseline justify-between gap-4">
        <h2 class="text-xl font-semibold tracking-tight">{props.title}</h2>
        <Show when={props.href}>
          {(href) => (
            <a href={href()} class="text-sm text-neutral-400 transition hover:text-white">
              See all
            </a>
          )}
        </Show>
      </div>

      <div class="group/row relative">
        <div
          ref={track}
          onScroll={updateEdges}
          class="bleed-x no-scrollbar grid snap-x snap-mandatory auto-cols-[78%] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain sm:auto-cols-[calc((100%-2rem)/3)] sm:gap-4 lg:auto-cols-[calc((100%-3rem)/4)] 2xl:auto-cols-[calc((100%-4rem)/5)]"
        >
          <For each={props.items} keyed={(item) => item.id}>
            {(item) => (
              <div class="snap-start">
                <BackdropCard item={item()} />
              </div>
            )}
          </For>
        </div>

        <div class="pointer-events-none absolute inset-0 hidden items-center px-2 sm:flex">
          <Show when={canPrev()}>
            <button
              type="button"
              aria-label={`Previous ${props.title}`}
              class={arrowClass}
              onClick={() => page(-1)}
            >
              <ChevronLeft class="size-5" aria-hidden="true" />
            </button>
          </Show>
          <Show when={canNext()}>
            <button
              type="button"
              aria-label={`Next ${props.title}`}
              class={[arrowClass, 'ml-auto']}
              onClick={() => page(1)}
            >
              <ChevronRight class="size-5" aria-hidden="true" />
            </button>
          </Show>
        </div>
      </div>
    </section>
  );
}
