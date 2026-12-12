import {
  createMemo,
  Errored,
  For,
  isPending,
  Loading,
  Repeat,
  Show,
  type ParentProps,
} from 'solid-js';

import GroupLabel from '@/components/ui/GroupLabel';
import type { MediaItem } from '@/domain/media';
import { errorMessage, useReportError } from '@/lib/errors';
import { searchCatalog, searchLibrary } from '@/lib/queries';
import SearchResultRow from './SearchResultRow';

const LIBRARY_LIMIT = 5;
const CATALOG_LIMIT = 6;

const notInLibrary = (items: MediaItem[]) => items.filter((item) => !item.request?.libraryId);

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

function RowsSkeleton(props: { count: number }) {
  return (
    <div class="space-y-1 px-2" aria-hidden="true">
      <Repeat count={props.count}>{() => <div class="skeleton h-12" />}</Repeat>
    </div>
  );
}

function Empty(props: { text: string }) {
  return <p class="px-2 py-1.5 text-sm text-neutral-500">{props.text}</p>;
}

function GroupError(props: { error: unknown }) {
  useReportError('search', () => props.error);
  return <Empty text={errorMessage(props.error)} />;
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

export default function SearchResults(props: ResultsProps) {
  return (
    <div class="space-y-2">
      <Group id="search-group-library" title="In your library">
        <Errored fallback={(error) => <GroupError error={error()} />}>
          <Loading fallback={<RowsSkeleton count={2} />}>
            <LibraryResults term={props.term} />
          </Loading>
        </Errored>
      </Group>
      <Group id="search-group-catalog" title="Add to your library">
        <Errored fallback={(error) => <GroupError error={error()} />}>
          <Loading fallback={<RowsSkeleton count={3} />}>
            <CatalogResults term={props.term} />
          </Loading>
        </Errored>
      </Group>
    </div>
  );
}
