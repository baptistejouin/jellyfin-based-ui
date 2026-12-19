import { For, Show } from 'solid-js';

import type { Person } from '@/domain/media';
import { personHref } from '@/lib/routes';
import FullCreditsLink from './FullCreditsLink';
import Avatar from '@/components/ui/Avatar';

export default function CastPanel(props: { cast: Person[]; moreHref?: string }) {
  return (
    <ul class="flex flex-wrap gap-x-8 gap-y-5">
      <For each={props.cast} keyed={(person) => person.id}>
        {(person) => (
          <li>
            <a href={personHref(person())} class="group flex items-center gap-3">
              <Avatar
                src={person().imageUrl}
                blurhash={person().imageBlurhash}
                name={person().name}
                class="size-12 rounded-md text-xl text-neutral-400 ring-1 ring-white/5 transition group-hover:ring-white/40"
              />
              <div class="leading-tight">
                <p class="text-base font-medium text-neutral-100 group-hover:underline">
                  {person().name}
                </p>
                <Show when={person().role}>
                  {(role) => <p class="text-sm text-neutral-500">{role()}</p>}
                </Show>
              </div>
            </a>
          </li>
        )}
      </For>
      <Show when={props.moreHref}>
        {(href) => (
          <li>
            <FullCreditsLink href={href()} />
          </li>
        )}
      </Show>
    </ul>
  );
}
