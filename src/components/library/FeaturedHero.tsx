import { For, Show } from 'solid-js';

import type { LibraryDetails } from '@/domain/media';
import FeaturedSlide from './FeaturedSlide';
import { useAutoplaySlides } from './use-autoplay-slides';

export { heroHeight } from './FeaturedSlide';

const AUTOPLAY_MS = 8000;

export default function FeaturedHero(props: { items: LibraryDetails[] }) {
  let track: HTMLDivElement | undefined;
  const slides = useAutoplaySlides(
    () => track,
    () => props.items.length,
    AUTOPLAY_MS,
  );

  return (
    <section
      class="relative"
      aria-roledescription="carousel"
      aria-label="Featured movies"
      onPointerEnter={slides.pause}
      onPointerLeave={slides.resume}
      onFocusIn={slides.pause}
      onFocusOut={slides.resume}
    >
      <div
        ref={track}
        onScroll={slides.onScroll}
        class="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        <For each={props.items} keyed={(item) => item.id}>
          {(item, i) => <FeaturedSlide item={item()} index={i()} total={props.items.length} />}
        </For>
      </div>

      <Show when={props.items.length > 1}>
        <div class="absolute inset-x-0 bottom-5 flex justify-center gap-2">
          <For each={props.items} keyed={(item) => item.id}>
            {(item, i) => (
              <button
                type="button"
                aria-label={`Show ${item().title}`}
                aria-current={slides.active() === i() ? 'true' : undefined}
                class="h-1.5 w-1.5 rounded-full bg-white/40 transition-all hover:bg-white/70 aria-current:w-6 aria-current:bg-white"
                onClick={() => slides.goTo(i())}
              />
            )}
          </For>
        </div>
      </Show>
    </section>
  );
}
