import { For, Show } from 'solid-js';

import type { CrewGroup } from '@/domain/media';
import { personHref } from '@/lib/routes';
import FactList, { Fact } from '@/components/ui/FactList';
import FullCreditsLink from './FullCreditsLink';
import Avatar from '@/components/ui/Avatar';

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
            <ul class="flex flex-wrap gap-x-6 gap-y-3 text-base sm:-mt-2.5">
              <For each={group().people} keyed={(person) => person.id}>
                {(person) => (
                  <li>
                    <a href={personHref(person())} class="group flex items-center gap-3">
                      <Avatar
                        src={person().imageUrl}
                        blurhash={person().imageBlurhash}
                        name={person().name}
                        class="size-10 rounded-md text-base text-neutral-400 ring-1 ring-white/5 transition group-hover:ring-white/40"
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
            <div class="sm:-mt-2.5">
              <FullCreditsLink href={href()} compact />
            </div>
          </Fact>
        )}
      </Show>
    </FactList>
  );
}
