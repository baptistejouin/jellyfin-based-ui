import Check from '@lucide/solid/icons/check';
import Plus from '@lucide/solid/icons/plus';
import { Show } from 'solid-js';

import type { MediaItem } from '@/domain/media';
import { canRequest, requestBadge } from '@/lib/request';
import { mediaHref } from '@/lib/routes';
import Badge from '@/components/ui/Badge';
import ImageFrame from '@/components/ui/ImageFrame';
import ProgressBar from '@/components/ui/ProgressBar';

export default function PosterCard(props: { item: MediaItem }) {
  return (
    <a href={mediaHref(props.item)} class="group block">
      <ImageFrame
        src={props.item.posterUrl}
        blurhash={props.item.posterBlurhash}
        class="aspect-2/3"
        interactive
        fallback={
          <div class="grid size-full place-items-center p-3 text-center text-sm text-neutral-500">
            {props.item.title}
          </div>
        }
      >
        <Show when={props.item.played}>
          <Badge class="absolute top-2 right-2">
            <Check class="size-3.5" stroke-width={3} aria-hidden="true" />
            Watched
          </Badge>
        </Show>
        <Show when={canRequest(props.item.request)}>
          <Badge class="absolute top-2 right-2">
            <Plus class="size-3.5" stroke-width={3} aria-hidden="true" />
            <span class="sr-only">Requestable</span>
          </Badge>
        </Show>
        <Show when={requestBadge(props.item.request)}>
          {(label) => <Badge class="absolute top-2 right-2">{label()}</Badge>}
        </Show>
        <Show when={props.item.request?.download}>
          {(download) => <ProgressBar value={download()} />}
        </Show>
      </ImageFrame>
      <p class="mt-3 truncate text-center text-sm font-semibold text-neutral-100 sm:text-base">
        {props.item.title}
      </p>
      <Show when={props.item.year}>
        {(year) => <p class="mt-0.5 text-center text-xs text-neutral-400 sm:text-sm">{year()}</p>}
      </Show>
    </a>
  );
}

export function PosterCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div class="skeleton aspect-2/3" />
      <div class="skeleton mx-auto mt-3 h-4 w-3/4 sm:h-5" />
      <div class="skeleton mx-auto mt-1.5 h-3 w-1/4 sm:h-4" />
    </div>
  );
}
