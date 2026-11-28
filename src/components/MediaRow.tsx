import { For, Show } from 'solid-js';

import type { MediaItem } from '../domain/media';
import BackdropCard from './BackdropCard';
import Carousel from './Carousel';

export default function MediaRow(props: { title: string; items: MediaItem[]; href?: string }) {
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

      <Carousel label={props.title}>
        <For each={props.items} keyed={(item) => item.id}>
          {(item) => <BackdropCard item={item()} />}
        </For>
      </Carousel>
    </section>
  );
}
