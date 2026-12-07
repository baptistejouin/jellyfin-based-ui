import { For, Show } from 'solid-js';

import type { Person } from '@/domain/media';
import { personHref } from '@/lib/routes';
import FullCreditsLink from './FullCreditsLink';
import Avatar from './ui/Avatar';
import MaybeLink from './ui/MaybeLink';

export default function CastPanel(props: { cast: Person[]; moreHref?: string }) {
  return (
    <ul class="flex flex-wrap gap-x-8 gap-y-5">
      <For each={props.cast} keyed={(person) => person.id}>
        {(person) => (
          <li>
            <MaybeLink href={personHref(person())} class="group flex items-center gap-3">
              <Avatar
                src={person().imageUrl}
                name={person().name}
                class="size-12 rounded-md text-xl text-neutral-400 ring-1 ring-white/5 transition group-[a:hover]:ring-white/40"
              />
              <div class="leading-tight">
                <p class="text-base font-medium text-neutral-100 group-[a:hover]:underline">
                  {person().name}
                </p>
                <Show when={person().role}>
                  {(role) => <p class="text-sm text-neutral-500">{role()}</p>}
                </Show>
              </div>
            </MaybeLink>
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
