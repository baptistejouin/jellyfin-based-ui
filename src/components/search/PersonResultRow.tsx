import { Show } from 'solid-js';

import Avatar from '@/components/ui/Avatar';
import type { Person } from '@/domain/media';
import { personHref } from '@/lib/routes';

export default function PersonResultRow(props: { person: Person }) {
  return (
    <a
      href={personHref(props.person)}
      class="flex items-center gap-3 rounded-lg px-2 py-1.5 transition outline-none hover:bg-white/10 focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
    >
      <Avatar
        src={props.person.imageUrl}
        name={props.person.name}
        class="size-9 rounded-full text-sm text-neutral-400"
      />
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-neutral-100">{props.person.name}</p>
        <Show when={props.person.knownFor?.length}>
          <p class="truncate text-xs text-neutral-500">{props.person.knownFor?.join(', ')}</p>
        </Show>
      </div>
    </a>
  );
}
