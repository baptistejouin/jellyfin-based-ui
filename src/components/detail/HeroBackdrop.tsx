import { Show, type ParentProps } from 'solid-js';

import type { MediaDetails } from '@/domain/media';
import { blurhashBackground } from '@/utils/blurhash';
import FadeImage from '@/components/ui/FadeImage';

export default function HeroBackdrop(
  props: ParentProps<{
    details: Pick<MediaDetails, 'heroUrl' | 'backdropUrl' | 'backdropBlurhash'>;
    lazy?: boolean;
    class?: string;
  }>,
) {
  return (
    <>
      <Show when={blurhashBackground(props.details.backdropBlurhash)}>
        {(style) => <div class="absolute inset-0" style={style()} />}
      </Show>
      <Show when={props.details.heroUrl}>
        {(url) => (
          <FadeImage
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
            class={[
              'absolute inset-0 size-full object-cover transition-opacity duration-500',
              props.class,
            ]}
          />
        )}
      </Show>
      {props.children}
      <div class="hero-scrim absolute inset-0 hidden sm:block" />
      <div class="top-scrim absolute inset-x-0 top-0 h-36" />
    </>
  );
}
