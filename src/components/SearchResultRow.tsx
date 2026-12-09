import Plus from '@lucide/solid/icons/plus';
import { Show } from 'solid-js';

import type { MediaItem } from '@/domain/media';
import { REQUEST_BADGES } from '@/lib/request-state';
import { mediaHref } from '@/lib/routes';
import Badge from './ui/Badge';

const KIND_LABELS = { movie: 'Movie', series: 'Show' } as const;

export function optionId(item: MediaItem): string {
  return `search-option-${item.source}-${item.kind}-${item.id}`;
}

export default function SearchResultRow(props: { item: MediaItem; active: boolean }) {
  return (
    <a
      href={mediaHref(props.item)}
      id={optionId(props.item)}
      role="option"
      aria-selected={props.active ? 'true' : 'false'}
      tabindex="-1"
      class="flex items-center gap-3 rounded-lg px-2 py-1.5 transition outline-none hover:bg-white/10 aria-selected:bg-white/10"
    >
      <div class="aspect-2/3 w-9 shrink-0 overflow-hidden rounded bg-neutral-800">
        <Show when={props.item.posterUrl}>
          {(url) => <img src={url()} alt="" loading="lazy" class="size-full object-cover" />}
        </Show>
      </div>
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-neutral-100">{props.item.title}</p>
        <p class="dot-list text-xs text-neutral-500">
          <Show when={props.item.year}>{(year) => <span>{year()}</span>}</Show>
          <span>{KIND_LABELS[props.item.kind]}</span>
        </p>
      </div>
      <Show when={props.item.request?.state === 'requestable'}>
        <Badge>
          <Plus class="size-3.5" stroke-width={3} aria-hidden="true" />
          <span class="sr-only">Requestable</span>
        </Badge>
      </Show>
      <Show when={props.item.request && REQUEST_BADGES[props.item.request.state]}>
        {(label) => <Badge>{label()}</Badge>}
      </Show>
    </a>
  );
}
