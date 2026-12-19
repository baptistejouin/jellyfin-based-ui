import ChevronLeft from '@lucide/solid/icons/chevron-left';
import ChevronRight from '@lucide/solid/icons/chevron-right';
import { createEffect, createSignal, onSettled, Show, type ParentProps } from 'solid-js';

import Button from './Button';

const arrowClass =
  'pointer-events-auto opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100';

const LANDSCAPE_COLUMNS =
  'auto-cols-[78%] sm:auto-cols-[calc((100%-2rem)/3)] lg:auto-cols-[calc((100%-3rem)/4)] 2xl:auto-cols-[calc((100%-4rem)/5)]';

export default function Carousel(
  props: ParentProps<{
    label: string;
    columns?: string;
    start?: { key: unknown; index: number };
  }>,
) {
  const [canPrev, setCanPrev] = createSignal(false);
  const [canNext, setCanNext] = createSignal(false);
  let track: HTMLDivElement | undefined;
  let startedKey: unknown;

  const updateEdges = () => {
    if (!track) return;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  };

  createEffect(
    () => props.start,
    (start) => {
      if (!track || !start || start.key === startedKey) return;
      startedKey = start.key;
      const first = track.children[0];
      const target = track.children[start.index];
      const aligned = first instanceof HTMLElement && target instanceof HTMLElement;
      track.scrollTo({ left: aligned ? target.offsetLeft - first.offsetLeft : 0 });
      updateEdges();
    },
  );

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
    <div class="group/row relative">
      <div
        ref={track}
        onScroll={updateEdges}
        class={[
          'bleed-x no-scrollbar grid snap-x snap-mandatory grid-flow-col gap-3 overflow-x-auto overscroll-x-contain *:snap-start sm:gap-4',
          props.columns ?? LANDSCAPE_COLUMNS,
        ]}
      >
        {props.children}
      </div>

      <div class="pointer-events-none absolute inset-0 hidden items-center px-2 sm:flex">
        <Show when={canPrev()}>
          <Button
            square
            aria-label={`Previous ${props.label}`}
            class={arrowClass}
            onClick={() => page(-1)}
          >
            <ChevronLeft class="size-5" aria-hidden="true" />
          </Button>
        </Show>
        <Show when={canNext()}>
          <Button
            square
            aria-label={`Next ${props.label}`}
            class={[arrowClass, 'ml-auto']}
            onClick={() => page(1)}
          >
            <ChevronRight class="size-5" aria-hidden="true" />
          </Button>
        </Show>
      </div>
    </div>
  );
}
