import { For, Show } from 'solid-js';

export default function Chips(props: { values: string[] }) {
  return (
    <Show when={props.values.length > 0}>
      <ul class="flex flex-wrap gap-2">
        <For each={props.values}>
          {(value) => (
            <li class="rounded-full bg-neutral-900 px-2.5 py-1 text-xs ring-1 ring-white/5 first-letter:uppercase">
              {value}
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}
