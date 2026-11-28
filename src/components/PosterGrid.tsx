import { For } from 'solid-js';

import type { MediaItem } from '../domain/media';
import PosterCard from './PosterCard';

export default function PosterGrid(props: { items: MediaItem[] }) {
  return (
    <div class="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-x-3 gap-y-5 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] sm:gap-x-4 sm:gap-y-6">
      <For each={props.items} keyed={(item) => item.id}>
        {(item) => <PosterCard item={item()} />}
      </For>
    </div>
  );
}
