import { Show } from 'solid-js';

import type { Person } from '../domain/media';

export default function PersonPhoto(props: { person: Person; class: string }) {
  return (
    <div
      class={[
        'grid shrink-0 place-items-center overflow-hidden rounded-md bg-neutral-800 text-xs font-medium text-neutral-400 ring-1 ring-white/5',
        props.class,
      ]}
    >
      <Show when={props.person.imageUrl} fallback={props.person.name.charAt(0)}>
        {(url) => <img src={url()} alt="" loading="lazy" class="size-full object-cover" />}
      </Show>
    </div>
  );
}
