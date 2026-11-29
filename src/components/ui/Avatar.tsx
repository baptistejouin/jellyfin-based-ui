import type { JSX } from '@solidjs/web';
import { Show } from 'solid-js';

export default function Avatar(props: {
  src?: string;
  name: string;
  class?: JSX.HTMLAttributes<HTMLDivElement>['class'];
}) {
  return (
    <div
      class={[
        'grid shrink-0 place-items-center overflow-hidden bg-neutral-800 font-medium',
        props.class,
      ]}
    >
      <Show when={props.src} fallback={props.name.charAt(0).toUpperCase()}>
        {(url) => <img src={url()} alt="" loading="lazy" class="size-full object-cover" />}
      </Show>
    </div>
  );
}
