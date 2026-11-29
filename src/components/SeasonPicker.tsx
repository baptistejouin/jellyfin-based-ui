import { For } from 'solid-js';

import type { Season } from '../domain/media';

export default function SeasonPicker(props: {
  seasons: Season[];
  selectedId: string | undefined;
  hrefFor: (season: Season) => string;
}) {
  return (
    <nav
      aria-label="Seasons"
      class="-mx-px no-scrollbar flex gap-2 overflow-x-auto overflow-y-hidden px-px py-px"
    >
      <For each={props.seasons} keyed={(season) => season.id}>
        {(season) => (
          <a
            href={props.hrefFor(season())}
            replace
            noscroll
            aria-current={season().id === props.selectedId ? 'true' : undefined}
            class={[
              'shrink-0 rounded-lg px-4 py-1.5 ring-1 ring-neutral-800',
              'text-sm font-medium text-neutral-400 transition hover:text-white',
              'aria-[current=true]:bg-white aria-[current=true]:text-neutral-950 aria-[current=true]:ring-white',
            ]}
          >
            {season().name}
          </a>
        )}
      </For>
    </nav>
  );
}
