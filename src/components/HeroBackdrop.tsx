import { Show, type ParentProps } from 'solid-js';

import type { MediaDetails } from '../domain/media';

export default function HeroBackdrop(
  props: ParentProps<{
    details: Pick<MediaDetails, 'heroUrl' | 'backdropUrl'>;
    lazy?: boolean;
    class?: string;
  }>,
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
      <div class="hero-scrim absolute inset-0 hidden sm:block" />
      <div class="top-scrim absolute inset-x-0 top-0 h-36" />
    </>
  );
}
