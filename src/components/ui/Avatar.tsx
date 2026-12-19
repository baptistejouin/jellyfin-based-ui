import type { JSX } from '@solidjs/web';
import { Show } from 'solid-js';

import { blurhashBackground } from '@/utils/blurhash';
import FadeImage from './FadeImage';

export default function Avatar(props: {
  src?: string;
  blurhash?: string;
  name: string;
  class?: JSX.HTMLAttributes<HTMLDivElement>['class'];
}) {
  return (
    <div
      class={[
        'grid shrink-0 place-items-center overflow-hidden bg-neutral-800 font-medium',
        props.class,
      ]}
      style={props.src ? blurhashBackground(props.blurhash) : undefined}
    >
      <Show when={props.src} fallback={props.name.charAt(0).toUpperCase()}>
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
  );
}
