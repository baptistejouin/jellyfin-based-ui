import { For } from 'solid-js';

export default function SeasonPicker(props: {
  seasons: { param: string; name: string; available: boolean }[];
  selected: string | undefined;
  hrefFor: (param: string) => string;
}) {
  return (
    <nav
      aria-label="Seasons"
      class="no-scrollbar -mx-px flex gap-2 overflow-x-auto overflow-y-hidden px-px py-px"
    >
      <For each={props.seasons} keyed={(season) => season.param}>
        {(season) => (
          <a
            href={props.hrefFor(season().param)}
            replace
            noscroll
            aria-current={season().param === props.selected ? 'true' : undefined}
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
