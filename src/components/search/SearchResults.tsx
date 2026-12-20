import { createMemo, Errored, For, isPending, Loading, Show, type ParentProps } from 'solid-js';

import SectionError from '@/components/layout/SectionError';
import EmptyState from '@/components/ui/EmptyState';
import GroupLabel from '@/components/ui/GroupLabel';
import RowsSkeleton from '@/components/ui/RowsSkeleton';
import type { MediaItem } from '@/domain/media';
import { searchCatalog, searchLibrary } from '@/lib/queries';
import { isInLibrary } from '@/lib/request';
import PersonResultRow from './PersonResultRow';
import SearchResultRow from './SearchResultRow';

const LIBRARY_LIMIT = 5;
const CATALOG_LIMIT = 6;
const PEOPLE_LIMIT = 3;

const notInLibrary = (items: MediaItem[]) => items.filter((item) => !isInLibrary(item.request));

function Group(props: ParentProps<{ id: string; title: string }>) {
  return (
    <div role="group" aria-labelledby={props.id} class="space-y-1">
      <GroupLabel id={props.id} class="px-2 pt-2">
        {props.title}
      </GroupLabel>
      {props.children}
    </div>
  );
}

function Empty(props: { text: string }) {
  return <EmptyState text={props.text} class="px-2 py-1.5" />;
}

type ResultsProps = { term: string };

function LibraryResults(props: ResultsProps) {
  const library = createMemo(() => searchLibrary(props.term));

  return (
    <div class={['transition-opacity', { 'opacity-60': isPending(() => library()) }]}>
      <Show when={library().length > 0} fallback={<Empty text="No matches in your library." />}>
        <For each={library().slice(0, LIBRARY_LIMIT)} keyed={(item) => item.id}>
          {(item) => <SearchResultRow item={item()} />}
        </For>
      </Show>
    </div>
  );
}

function CatalogResults(props: ResultsProps) {
  const catalog = createMemo(() => searchCatalog(props.term, 1));

  return (
    <div class={['transition-opacity', { 'opacity-60': isPending(() => catalog()) }]}>
      <Show
        when={notInLibrary(catalog().items).length > 0}
        fallback={<Empty text="No other movies or shows found." />}
      >
        <For
          each={notInLibrary(catalog().items).slice(0, CATALOG_LIMIT)}
          keyed={(item) => `${item.kind}-${item.id}`}
        >
          {(item) => <SearchResultRow item={item()} />}
        </For>
      </Show>
    </div>
  );
}

function PeopleResults(props: ResultsProps) {
  const catalog = createMemo(() => searchCatalog(props.term, 1));

  return (
    <Show when={catalog().people.length > 0}>
      <Group id="search-group-people" title="People">
        <For each={catalog().people.slice(0, PEOPLE_LIMIT)} keyed={(person) => person.id}>
          {(person) => <PersonResultRow person={person()} />}
        </For>
      </Group>
    </Show>
  );
}

export default function SearchResults(props: ResultsProps) {
  return (
    <div class="space-y-2">
      <Group id="search-group-library" title="In your library">
        <Errored fallback={(error) => <SectionError error={error()} class="px-2 py-1.5" />}>
          <Loading fallback={<RowsSkeleton count={2} class="px-2" />}>
            <LibraryResults term={props.term} />
          </Loading>
        </Errored>
      </Group>
      <Group id="search-group-catalog" title="Add to your library">
        <Errored fallback={(error) => <SectionError error={error()} class="px-2 py-1.5" />}>
          <Loading fallback={<RowsSkeleton count={3} class="px-2" />}>
            <CatalogResults term={props.term} />
          </Loading>
        </Errored>
      </Group>
      <Errored fallback={() => null}>
        <Loading fallback={null}>
          <PeopleResults term={props.term} />
        </Loading>
      </Errored>
    </div>
  );
}
