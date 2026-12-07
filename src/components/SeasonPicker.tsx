import { For } from 'solid-js';

export default function SeasonPicker(props: {
  seasons: { number: number; name: string; available: boolean }[];
  selected: number | undefined;
  hrefFor: (number: number) => string;
}) {
  return (
    <nav
      aria-label="Seasons"
      class="no-scrollbar -mx-px flex gap-2 overflow-x-auto overflow-y-hidden px-px py-px"
    >
      <For each={props.seasons} keyed={(season) => season.number}>
        {(season) => (
          <a
            href={props.hrefFor(season().number)}
            replace
            noscroll
            aria-current={season().number === props.selected ? 'true' : undefined}
            title={season().available ? undefined : 'Not in your library'}
            class={[
              'shrink-0 rounded-lg px-4 py-1.5 ring-1 ring-neutral-800',
              'text-sm font-medium text-neutral-400 transition hover:text-white',
              'aria-[current=true]:bg-white aria-[current=true]:text-neutral-950 aria-[current=true]:ring-white',
              { 'text-neutral-600 opacity-60': !season().available },
            ]}
          >
            {season().name}
          </a>
        )}
      </For>
    </nav>
  );
}
