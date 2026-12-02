import { For, Show } from 'solid-js';

import type { Person } from '../domain/media';
import { personHref } from '../lib/routes';
import FullCreditsLink from './FullCreditsLink';
import PersonPhoto from './PersonPhoto';

export default function CastPanel(props: { cast: Person[]; moreHref?: string }) {
  return (
    <ul class="flex flex-wrap gap-x-6 gap-y-4">
      <For each={props.cast} keyed={(person) => person.id}>
        {(person) => (
          <li>
            <a href={personHref(person().id)} class="group flex items-center gap-2.5">
              <PersonPhoto person={person()} class="size-9 transition group-hover:ring-white/40" />
              <div class="leading-tight">
                <p class="text-sm font-medium text-neutral-100 group-hover:underline">
                  {person().name}
                </p>
                <Show when={person().role}>
                  {(role) => <p class="text-xs text-neutral-500">{role()}</p>}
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
