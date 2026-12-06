import ChevronLeft from '@lucide/solid/icons/chevron-left';
import ChevronRight from '@lucide/solid/icons/chevron-right';
import { createSignal, onSettled, Show, type ParentProps } from 'solid-js';

import Button from './Button';

const arrowClass =
  'pointer-events-auto opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100';

const LANDSCAPE_COLUMNS =
  'auto-cols-[78%] sm:auto-cols-[calc((100%-2rem)/3)] lg:auto-cols-[calc((100%-3rem)/4)] 2xl:auto-cols-[calc((100%-4rem)/5)]';

export const POSTER_COLUMNS =
  'auto-cols-[30%] sm:auto-cols-[calc((100%-4rem)/5)] lg:auto-cols-[calc((100%-6rem)/7)] 2xl:auto-cols-[calc((100%-8rem)/9)]';

export default function Carousel(props: ParentProps<{ label: string; columns?: string }>) {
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
            class={`${arrowClass} ml-auto`}
            onClick={() => page(1)}
          >
            <ChevronRight class="size-5" aria-hidden="true" />
          </Button>
        </Show>
      </div>
    </div>
  );
}
