import { For } from 'solid-js';

import type { MediaItem } from '../domain/media';
import PosterCard from './PosterCard';

export default function PosterGrid(props: { items: MediaItem[] }) {
  return (
    <div class="poster-grid">
      <For each={props.items} keyed={(item) => item.id}>
        {(item) => <PosterCard item={item()} />}
      </For>
    </div>
  );
}
