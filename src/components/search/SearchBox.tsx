import SearchIcon from '@lucide/solid/icons/search';
import X from '@lucide/solid/icons/x';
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

import type { MediaItem } from '@/domain/media';
import { errorMessage, useReportError } from '@/lib/errors';
import { searchCatalog, searchLibrary } from '@/lib/queries';
import SearchResultRow from './SearchResultRow';
import { useSearchBox } from './use-search-box';
import GroupLabel from '@/components/ui/GroupLabel';

const LIBRARY_LIMIT = 5;
const CATALOG_LIMIT = 6;
const RESULTS_ID = 'search-results';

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

function Results(props: ResultsProps) {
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

export default function SearchBox(props: { class?: string }) {
  let root: HTMLDivElement | undefined;
  let field: HTMLInputElement | undefined;
  let panel: HTMLDivElement | undefined;
  const search = useSearchBox({ root: () => root, field: () => field, panel: () => panel });

  return (
    <div
      ref={root}
      data-open={search.focused() ? '' : undefined}
      onFocusIn={search.onFocusIn}
      onFocusOut={search.onFocusOut}
      onKeyDown={search.onKeyDown}
      class={[
        'relative',
        'max-md:data-open:fixed max-md:data-open:inset-0 max-md:data-open:flex max-md:data-open:flex-col',
        'max-md:data-open:bg-neutral-950 max-md:data-open:px-4 max-md:data-open:pt-3',
        props.class,
      ]}
    >
      <div class="flex items-center gap-3">
        <div class="relative flex-1">
          <SearchIcon
            class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-300"
            aria-hidden="true"
          />
          <input
            ref={field}
            type="search"
            autocomplete="off"
            placeholder="Search movies and shows"
            aria-label="Search movies and shows"
            aria-controls={RESULTS_ID}
            class={[
              'h-10 w-full rounded-lg bg-white/15 pr-10 pl-10 text-sm text-white',
              '[&::-webkit-search-cancel-button]:appearance-none',
              'transition outline-none placeholder:text-neutral-300',
              'hover:bg-white/25 focus:bg-white/25 focus:ring-2 focus:ring-white',
            ]}
            value={search.input()}
            onInput={(e) => search.updateInput(e.currentTarget.value)}
          />
          <Show when={search.input()}>
            <button
              type="button"
              aria-label="Clear search"
              class="absolute top-1/2 right-2.5 grid size-6 -translate-y-1/2 place-items-center rounded-full text-neutral-300 transition hover:text-white"
              onMouseDown={(e) => e.preventDefault()}
              onClick={search.clear}
            >
              <X class="size-4" aria-hidden="true" />
            </button>
          </Show>
        </div>
        <Show when={search.focused()}>
          <button
            type="button"
            class="text-sm font-semibold text-neutral-300 transition hover:text-white md:hidden"
            onClick={search.close}
          >
            Cancel
          </button>
        </Show>
      </div>

      <Show when={search.open()}>
        <div
          ref={panel}
          id={RESULTS_ID}
          role="region"
          aria-label="Search results"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest('a')) search.close();
          }}
          class={[
            'overflow-y-auto overscroll-contain p-2 [text-shadow:none]',
            'max-md:mt-3 max-md:flex-1',
            'md:absolute md:top-full md:right-0 md:mt-2 md:max-h-[70vh] md:w-[26rem]',
            'md:rounded-lg md:border md:border-neutral-800 md:bg-neutral-900 md:shadow-xl',
          ]}
        >
          <Results term={search.term()} />
          <button
            type="button"
            class="mt-2 flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm text-neutral-300 transition outline-none hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
            onMouseDown={(e) => e.preventDefault()}
            onClick={search.seeAll}
          >
            See all results
            <kbd class="text-xs text-neutral-500">↵</kbd>
          </button>
        </div>
      </Show>
    </div>
  );
}
