import { createEffect, createMemo, Errored, For, Loading, Repeat, Show } from 'solid-js';

import PosterCard, { PosterCardSkeleton } from '@/components/cards/PosterCard';
import Avatar from '@/components/ui/Avatar';
import type { Person } from '@/domain/media';
import { getLibraryTitlesWith, searchCatalog } from '@/lib/queries';
import { personHref } from '@/lib/routes';
import { optional } from '@/utils/errors';
import ResultGroup from './ResultGroup';

const MAX_PEOPLE = 6;

type Layout = { people: number; titles: number };
const layouts = new Map<string, Layout>();

function PersonCard(props: { person: Person }) {
  return (
    <a href={personHref(props.person)} class="group block w-24 shrink-0 text-center sm:w-28">
      <Avatar
        src={props.person.imageUrl}
        name={props.person.name}
        class="mx-auto size-20 rounded-full text-2xl text-neutral-400 ring-1 ring-white/5 transition group-hover:ring-white/40 sm:size-24"
      />
      <p class="mt-2 truncate text-sm font-medium text-neutral-100 group-hover:underline">
        {props.person.name}
      </p>
      <p class="h-4 truncate text-xs text-neutral-500">{props.person.knownFor?.join(', ')}</p>
    </a>
  );
}

function PersonCardSkeleton() {
  return (
    <div class="w-24 shrink-0 sm:w-28" aria-hidden="true">
      <div class="skeleton mx-auto size-20 rounded-full sm:size-24" />
      <div class="skeleton mx-auto mt-2 h-5 w-3/4" />
      <div class="skeleton mx-auto h-4 w-1/2" />
    </div>
  );
}

function PeopleSkeleton(props: { layout: Layout }) {
  return (
    <Show when={props.layout.people > 0}>
      <ResultGroup title="People">
        <div class="flex gap-4 overflow-hidden p-px">
          <Repeat count={props.layout.people}>{() => <PersonCardSkeleton />}</Repeat>
        </div>
      </ResultGroup>
      <Show when={props.layout.titles > 0}>
        <section class="space-y-6">
          <div class="skeleton h-4 w-64" />
          <div class="poster-grid">
            <Repeat count={props.layout.titles}>{() => <PosterCardSkeleton />}</Repeat>
          </div>
        </section>
      </Show>
    </Show>
  );
}

function People(props: { term: string }) {
  const catalog = createMemo(() => searchCatalog(props.term, 1));
  const people = () => catalog().people.slice(0, MAX_PEOPLE);
  const featured = createMemo(async () => {
    const person = catalog().topPerson;
    if (!person) return undefined;
    const titles = await optional(getLibraryTitlesWith(person.name), 'library-titles-with');
    return titles?.length ? { person, titles } : undefined;
  });

  createEffect(
    () => ({
      term: props.term,
      layout: { people: people().length, titles: featured()?.titles.length ?? 0 },
    }),
    ({ term, layout }) => {
      layouts.set(term, layout);
    },
  );

  return (
    <Show when={people().length > 0}>
      <ResultGroup title="People">
        <ul class="no-scrollbar flex gap-4 overflow-x-auto p-px">
          <For each={people()} keyed={(person) => person.id}>
            {(person) => (
              <li>
                <PersonCard person={person()} />
              </li>
            )}
          </For>
        </ul>
      </ResultGroup>
      <Show when={featured()}>
        {(match) => (
          <ResultGroup title={`With ${match().person.name} in your library`}>
            <div class="poster-grid">
              <For each={match().titles} keyed={(item) => item.id}>
                {(item) => <PosterCard item={item()} />}
              </For>
            </div>
          </ResultGroup>
        )}
      </Show>
    </Show>
  );
}

export default function PeopleResults(props: { term: string }) {
  return (
    <Errored fallback={() => null}>
      <Loading
        fallback={
          <Show when={layouts.get(props.term)}>
            {(layout) => <PeopleSkeleton layout={layout()} />}
          </Show>
        }
      >
        <People term={props.term} />
      </Loading>
    </Errored>
  );
}
