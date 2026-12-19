import Plus from '@lucide/solid/icons/plus';
import { Show } from 'solid-js';

import type { MediaItem } from '@/domain/media';
import { blurhashBackground } from '@/utils/blurhash';
import { canRequest, requestBadge } from '@/lib/request';
import { mediaHref } from '@/lib/routes';
import Badge from '@/components/ui/Badge';
import FadeImage from '@/components/ui/FadeImage';

const KIND_LABELS = { movie: 'Movie', series: 'Show' } as const;

export default function SearchResultRow(props: { item: MediaItem }) {
  return (
    <a
      href={mediaHref(props.item)}
      class="flex items-center gap-3 rounded-lg px-2 py-1.5 transition outline-none hover:bg-white/10 focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
    >
      <div
        class="aspect-2/3 w-9 shrink-0 overflow-hidden rounded bg-neutral-800"
        style={blurhashBackground(props.item.posterBlurhash)}
      >
        <Show when={props.item.posterUrl}>
          {(url) => (
            <FadeImage
              src={url()}
              alt=""
              loading="lazy"
              decoding="async"
              class="size-full object-cover transition-opacity duration-300"
            />
          )}
        </Show>
      </div>
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-neutral-100">{props.item.title}</p>
        <p class="dot-list text-xs text-neutral-500">
          <Show when={props.item.year}>{(year) => <span>{year()}</span>}</Show>
          <span>{KIND_LABELS[props.item.kind]}</span>
        </p>
      </div>
      <Show when={canRequest(props.item.request)}>
        <Badge>
          <Plus class="size-3.5" stroke-width={3} aria-hidden="true" />
          <span class="sr-only">Requestable</span>
        </Badge>
      </Show>
      <Show when={requestBadge(props.item.request)}>{(label) => <Badge>{label()}</Badge>}</Show>
    </a>
  );
}
