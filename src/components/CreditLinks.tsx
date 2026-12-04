import { For } from 'solid-js';

import type { Person } from '@/domain/media';
import { personHref } from '@/lib/routes';

export default function CreditLinks(props: { people: Person[]; class?: string }) {
  return (
    <span class="sep-[',_']">
      <For each={props.people} keyed={(person) => person.id}>
        {(person) => (
          <span>
            <a
              href={personHref(person().id)}
              class={[
                'underline-offset-2 transition hover:text-white hover:underline',
                props.class,
              ]}
            >
              {person().name}
            </a>
          </span>
        )}
      </For>
    </span>
  );
}
