import type { JSX } from '@solidjs/web';
import { Show, type ParentProps } from 'solid-js';

import { blurhashBackground } from '@/utils/blurhash';
import FadeImage from './FadeImage';

export default function ImageFrame(
  props: ParentProps<{
    src?: string;
    blurhash?: string;
    class: string;
    interactive?: boolean;
    fallback?: JSX.Element;
  }>,
) {
  return (
    <div
      class={['relative overflow-hidden rounded-lg bg-neutral-900', props.class]}
      style={blurhashBackground(props.blurhash)}
    >
      <Show when={props.src} fallback={props.fallback}>
        {(url) => (
          <FadeImage
            src={url()}
            alt=""
            loading="lazy"
            decoding="async"
            class={[
              'size-full object-cover transition-[opacity,scale] duration-300',
              { 'group-hover:scale-[1.03]': props.interactive },
            ]}
          />
        )}
      </Show>
      {props.children}
      <div
        class={[
          'pointer-events-none absolute inset-0 rounded-lg ring-1 ring-white/5 ring-inset',
          { 'transition group-hover:ring-white/40': props.interactive },
        ]}
      />
    </div>
  );
}
