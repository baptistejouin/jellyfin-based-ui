import { Show } from 'solid-js';

import type { MediaItem } from '../domain/media';
import { mediaHref } from '../lib/routes';

export default function PosterCard(props: { item: MediaItem }) {
  return (
    <a href={mediaHref(props.item)} class="group block">
      <div class="relative aspect-[2/3] overflow-hidden rounded-lg bg-neutral-900">
        <Show
          when={props.item.posterUrl}
          fallback={
            <div class="grid size-full place-items-center p-3 text-center text-sm text-neutral-500">
              {props.item.title}
            </div>
          }
        >
          {(url) => (
            <img
              src={url()}
              alt=""
              loading="lazy"
              decoding="async"
              class="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          )}
        </Show>
        <div class="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-white/5 transition ring-inset group-hover:ring-white/40" />
      </div>
      <p class="mt-2 truncate text-sm font-medium text-neutral-200">{props.item.title}</p>
      <Show when={props.item.year}>
        {(year) => <p class="text-xs text-neutral-500">{year()}</p>}
      </Show>
    </a>
  );
}
