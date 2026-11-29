import { Show, type ParentProps } from 'solid-js';

import type { MediaDetails } from '../domain/media';

export default function HeroBackdrop(
  props: ParentProps<{ details: MediaDetails; lazy?: boolean; class?: string }>,
) {
  return (
    <>
      <Show when={props.details.heroUrl}>
        {(url) => (
          <img
            src={url()}
            srcset={
              props.details.backdropUrl
                ? `${props.details.backdropUrl} 720w, ${url()} 1920w`
                : undefined
            }
            sizes="100vw"
            alt=""
            loading={props.lazy ? 'lazy' : 'eager'}
            fetchpriority={props.lazy ? 'auto' : 'high'}
            decoding="async"
            class={['absolute inset-0 size-full object-cover', props.class]}
          />
        )}
      </Show>
      {props.children}
      <div class="absolute inset-0 hidden hero-scrim sm:block" />
      <div class="absolute inset-x-0 top-0 h-36 top-scrim" />
    </>
  );
}
