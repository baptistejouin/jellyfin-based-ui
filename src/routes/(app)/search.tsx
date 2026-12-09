import { revalidate, useSearchParams } from '@solidjs/router';
import {
  createMemo,
  createSignal,
  Errored,
  For,
  Loading,
  Repeat,
  Show,
  type ParentProps,
} from 'solid-js';

import MediaSections from '@/components/library/MediaSections';
import Page from '@/components/layout/Page';
import PosterCard, { PosterCardSkeleton } from '@/components/cards/PosterCard';
import SectionError from '@/components/layout/SectionError';
import GroupLabel from '@/components/ui/GroupLabel';
import ResultsState from '@/components/ui/ResultsState';
import type { MediaItem } from '@/domain/media';
import { searchCatalog, searchLibrary } from '@/lib/queries';
import { whenVisible } from '@/lib/when-visible';

const CATALOG_PAGE_SIZE = 20;

const catalogKey = (item: MediaItem) => `${item.kind}-${item.id}`;
const notInLibrary = (items: MediaItem[]) => items.filter((item) => !item.request?.libraryId);

function ResultGroup(props: ParentProps<{ title: string }>) {
  return (
    <section class="space-y-6">
      <GroupLabel>{props.title}</GroupLabel>
      {props.children}
    </section>
  );
}

function LibraryResults(props: { term: string }) {
  const results = createMemo(() => searchLibrary(props.term));

  return (
    <ResultsState items={results()} empty="Nothing in your library matches your search.">
      <MediaSections items={results()} />
    </ResultsState>
  );
}

function CatalogResults(props: { term: string }) {
  const first = createMemo(() => searchCatalog(props.term, 1));
  const [pageCount, setPageCount] = createSignal(() => (props.term, 1));
  const hasMore = () => pageCount() < first().totalPages;
  const candidates = () => (first().totalPages > 1 ? first().items : notInLibrary(first().items));

  const loadMore = () => {
    if (hasMore()) setPageCount((count) => count + 1);
  };

  return (
    <ResultsState items={candidates()} empty="No other movies or shows found.">
      <div class="poster-grid">
        <Repeat count={pageCount()}>
          {(index) => {
            const chunk = createMemo(() => searchCatalog(props.term, index + 1));
            return (
              <Loading
                fallback={<Repeat count={CATALOG_PAGE_SIZE}>{() => <PosterCardSkeleton />}</Repeat>}
              >
                <For each={notInLibrary(chunk().items)} keyed={catalogKey}>
                  {(item) => <PosterCard item={item()} />}
                </For>
              </Loading>
            );
          }}
        </Repeat>
      </div>
      <Show when={hasMore()}>
        <div ref={whenVisible(loadMore)} />
      </Show>
    </ResultsState>
  );
}

export default function Search() {
  const [searchParams] = useSearchParams<{ q?: string }>();
  const term = () => searchParams.q?.trim() ?? '';

  return (
    <Page title="Search" heading={term() ? `Results for “${term()}”` : 'Search'}>
      <Show
        when={term()}
        fallback={
          <p class="text-sm text-neutral-500">
            Search your library, or find new movies and shows to request.
          </p>
        }
      >
        {(value) => (
          <div class="space-y-12">
            <ResultGroup title="In your library">
              <LibraryResults term={value()} />
            </ResultGroup>
            <ResultGroup title="Add to your library">
              <Errored
                fallback={(error, reset) => (
                  <SectionError
                    error={error()}
                    onRetry={() => {
                      revalidate(searchCatalog.key);
                      reset();
                    }}
                  />
                )}
              >
                <CatalogResults term={value()} />
              </Errored>
            </ResultGroup>
          </div>
        )}
      </Show>
    </Page>
  );
}
