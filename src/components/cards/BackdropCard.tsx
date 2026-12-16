import Check from '@lucide/solid/icons/check';
import { Show } from 'solid-js';

import Badge from '@/components/ui/Badge';
import ImageFrame from '@/components/ui/ImageFrame';
import ProgressBar from '@/components/ui/ProgressBar';

export default function BackdropCard(props: {
  href: string;
  title: string;
  imageUrl?: string;
  imageBlurhash?: string;
  thumbUrl?: string;
  thumbBlurhash?: string;
  logoUrl?: string;
  subtitle?: string;
  progress?: number;
  badge?: string;
  played?: boolean;
}) {
  return (
    <a href={props.href} class="group block">
      <ImageFrame
        src={props.thumbUrl ?? props.imageUrl}
        blurhash={props.thumbUrl ? props.thumbBlurhash : props.imageBlurhash}
        class="aspect-video"
        interactive
      >
        <Show when={!props.thumbUrl} fallback={<span class="sr-only">{props.title}</span>}>
          <div class="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />
          <div class="absolute inset-x-0 bottom-0 p-3">
            <Show
              when={props.logoUrl}
              fallback={
                <p class="line-clamp-2 text-base font-semibold drop-shadow">{props.title}</p>
              }
            >
              {(url) => (
                <img
                  src={url()}
                  alt={props.title}
                  loading="lazy"
                  decoding="async"
                  class="max-h-10 max-w-[60%] object-contain object-left drop-shadow sm:max-h-12"
                />
              )}
            </Show>
          </div>
        </Show>
        <Show
          when={props.badge}
          fallback={
            <Show when={props.played}>
              <Badge class="absolute top-2 right-2">
                <Check class="size-3.5" stroke-width={3} aria-hidden="true" />
                Watched
              </Badge>
            </Show>
          }
        >
          {(badge) => <Badge class="absolute top-2 right-2">{badge()}</Badge>}
        </Show>
        <Show when={props.progress}>{(progress) => <ProgressBar value={progress()} />}</Show>
      </ImageFrame>
      <Show when={props.subtitle}>
        {(subtitle) => <p class="mt-2 truncate text-sm text-neutral-400">{subtitle()}</p>}
      </Show>
    </a>
  );
}
