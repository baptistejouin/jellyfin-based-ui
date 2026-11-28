import { Show } from 'solid-js';

import type { MediaItem } from '../domain/media';
import { mediaHref } from '../lib/routes';

export default function BackdropCard(props: { item: MediaItem }) {
  return (
    <a href={mediaHref(props.item)} class="group block">
      <div class="relative aspect-video overflow-hidden rounded-lg bg-neutral-900">
        <Show when={props.item.backdropUrl}>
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
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <div class="absolute inset-x-0 bottom-0 p-3">
          <Show
            when={props.item.logoUrl}
            fallback={
              <p class="line-clamp-2 text-base font-semibold drop-shadow">{props.item.title}</p>
            }
          >
            {(url) => (
              <img
                src={url()}
                alt={props.item.title}
                loading="lazy"
                decoding="async"
                class="max-h-10 max-w-[60%] object-contain object-left drop-shadow sm:max-h-12"
              />
            )}
          </Show>
        </div>
        <div class="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-white/5 transition ring-inset group-hover:ring-white/40" />
      </div>
    </a>
  );
}
