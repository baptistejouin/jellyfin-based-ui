import { Show } from 'solid-js';

import ImageFrame from './ui/ImageFrame';
import ProgressBar from './ui/ProgressBar';

export default function BackdropCard(props: {
  href: string;
  title: string;
  imageUrl?: string;
  logoUrl?: string;
  subtitle?: string;
  progress?: number;
}) {
  return (
    <a href={props.href} class="group block">
      <ImageFrame src={props.imageUrl} class="aspect-video" interactive>
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <div class="absolute inset-x-0 bottom-0 p-3">
          <Show
            when={props.logoUrl}
            fallback={<p class="line-clamp-2 text-base font-semibold drop-shadow">{props.title}</p>}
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
        <Show when={props.progress}>{(progress) => <ProgressBar value={progress()} />}</Show>
      </ImageFrame>
      <Show when={props.subtitle}>
        {(subtitle) => <p class="mt-2 truncate text-sm text-neutral-400">{subtitle()}</p>}
      </Show>
    </a>
  );
}
