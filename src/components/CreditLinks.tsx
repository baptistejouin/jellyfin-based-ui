import { For } from 'solid-js';

import type { Person } from '@/domain/media';
import { personHref } from '@/lib/routes';
import MaybeLink from './ui/MaybeLink';

export default function CreditLinks(props: { people: Person[]; class?: string }) {
  return (
    <span class="sep-[',_']">
      <For each={props.people} keyed={(person) => person.id}>
        {(person) => (
          <span>
            <MaybeLink
              href={personHref(person())}
              class={[
                'underline-offset-2 transition [a&]:hover:text-white [a&]:hover:underline',
                props.class,
              ]}
            >
              {person().name}
            </MaybeLink>
          </span>
        )}
      </For>
    </span>
  );
}
