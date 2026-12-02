import { For, Show } from 'solid-js';

import type { CrewGroup } from '../domain/media';
import { personHref } from '../lib/routes';
import FactList, { Fact } from './ui/FactList';
import FullCreditsLink from './FullCreditsLink';
import PersonPhoto from './PersonPhoto';

const PLURALS: Record<string, string> = { Music: 'Music' };

function label(group: CrewGroup) {
  return group.people.length > 1 ? (PLURALS[group.role] ?? `${group.role}s`) : group.role;
}

export default function CrewPanel(props: { crew: CrewGroup[]; moreHref?: string }) {
  return (
    <FactList>
      <For each={props.crew} keyed={(group) => group.role}>
        {(group) => (
          <Fact label={label(group())}>
            <ul class="flex flex-wrap gap-x-5 gap-y-2 sm:-mt-1">
              <For each={group().people} keyed={(person) => person.id}>
                {(person) => (
                  <li>
                    <a href={personHref(person().id)} class="group flex items-center gap-2">
                      <PersonPhoto
                        person={person()}
                        class="size-7 transition group-hover:ring-white/40"
                      />
                      <span>
                        <span class="group-hover:underline">{person().name}</span>
                        <Show when={person().role}>
                          {(role) => <span class="text-neutral-500"> ({role()})</span>}
                        </Show>
                      </span>
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </Fact>
        )}
      </For>
      <Show when={props.moreHref}>
        {(href) => (
          <Fact label="More">
            <FullCreditsLink href={href()} compact />
          </Fact>
        )}
      </Show>
    </FactList>
  );
}
