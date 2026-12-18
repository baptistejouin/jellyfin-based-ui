import { createSignal, Show } from 'solid-js';

import type { PersonDetails } from '@/domain/media';
import { formatDate, yearsBetween } from '@/utils/format';
import { LinkList } from '@/components/detail/DetailsPanel';
import PosterViewer from '@/components/detail/PosterViewer';
import Avatar from '@/components/ui/Avatar';

const LONG_BIOGRAPHY = 600;

function born(person: PersonDetails) {
  if (!person.birthDate) return undefined;
  const age = person.deathDate ? '' : ` (age ${yearsBetween(person.birthDate)})`;
  return `Born ${formatDate(person.birthDate)}${age}`;
}

function died(person: PersonDetails) {
  if (!person.deathDate) return undefined;
  const age = person.birthDate ? ` (aged ${yearsBetween(person.birthDate, person.deathDate)})` : '';
  return `Died ${formatDate(person.deathDate)}${age}`;
}

export default function PersonHeader(props: { person: PersonDetails }) {
  const [expanded, setExpanded] = createSignal(false);
  const collapsible = () => (props.person.biography?.length ?? 0) > LONG_BIOGRAPHY;

  return (
    <section class="grid gap-x-10 gap-y-6 sm:grid-cols-[12rem_1fr] lg:grid-cols-[16rem_1fr]">
      <Show
        when={props.person.imageUrl}
        fallback={
          <Avatar
            name={props.person.name}
            class="aspect-2/3 w-32 rounded-lg text-4xl text-neutral-500 sm:w-full"
          />
        }
      >
        {(url) => (
          <PosterViewer
            posterUrl={url()}
            largeUrl={props.person.imageLargeUrl}
            title={props.person.name}
            label="photo"
            class="w-32 self-start sm:w-full"
          />
        )}
      </Show>

      <div class="flex min-w-0 flex-col gap-4">
        <h1 class="text-3xl font-bold tracking-tight sm:text-5xl">{props.person.name}</h1>

        <p class="dot-list text-sm text-neutral-500">
          <Show when={born(props.person)}>{(text) => <span>{text()}</span>}</Show>
          <Show when={props.person.birthPlace}>{(place) => <span>{place()}</span>}</Show>
          <Show when={died(props.person)}>{(text) => <span>{text()}</span>}</Show>
        </p>

        <Show when={props.person.biography}>
          {(biography) => (
            <div class="max-w-3xl space-y-2">
              <p
                class={[
                  'leading-relaxed whitespace-pre-line text-neutral-200',
                  { 'line-clamp-6': collapsible() && !expanded() },
                ]}
              >
                {biography()}
              </p>
              <Show when={collapsible()}>
                <button
                  type="button"
                  class="text-sm text-neutral-400 transition hover:text-white"
                  onClick={() => setExpanded((value) => !value)}
                >
                  {expanded() ? 'Show less' : 'Read more'}
                </button>
              </Show>
            </div>
          )}
        </Show>

        <LinkList links={props.person.links} />
      </div>
    </section>
  );
}
