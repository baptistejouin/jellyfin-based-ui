import { revalidate, useSearchParams } from '@solidjs/router';
import { createEffect, createMemo, Errored, For, Repeat, Show } from 'solid-js';

import MediaSections, {
  countByKind,
  type MediaCounts,
  MediaSectionsSkeleton,
} from '@/components/library/MediaSections';
import PagedGrid from '@/components/library/PagedGrid';
import { useLoadedPages } from '@/components/library/use-loaded-pages';
import Page from '@/components/layout/Page';
import PosterCard, { PosterCardSkeleton } from '@/components/cards/PosterCard';
import PeopleResults from '@/components/search/PeopleResults';
import ResultGroup from '@/components/search/ResultGroup';
import SectionError from '@/components/layout/SectionError';
import ResultsState from '@/components/ui/ResultsState';
import type { MediaItem } from '@/domain/media';
import { searchCatalog, searchLibrary } from '@/lib/queries';
import { isInLibrary } from '@/lib/request';

const CATALOG_PAGE_SIZE = 20;

const libraryCounts = new Map<string, MediaCounts>();

const catalogKey = (item: MediaItem) => `${item.kind}-${item.id}`;
const notInLibrary = (items: MediaItem[]) => items.filter((item) => !isInLibrary(item.request));

function LibraryResults(props: { term: string }) {
  const results = createMemo(() => searchLibrary(props.term));

  createEffect(
    () => ({ term: props.term, counts: countByKind(results()) }),
    ({ term, counts }) => {
      libraryCounts.set(term, counts);
    },
  );

  return (
    <ResultsState
      items={results()}
      empty="Nothing in your library matches your search."
      fallback={
        <Show when={libraryCounts.get(props.term)} fallback={<div class="skeleton h-96" />}>
          {(counts) => <MediaSectionsSkeleton counts={counts()} />}
        </Show>
      }
    >
      <MediaSections items={results()} />
    </ResultsState>
  );
}

function CatalogResults(props: { term: string }) {
  const first = createMemo(() => searchCatalog(props.term, 1));
  const paging = useLoadedPages(
    () => ['search', props.term],
    () => first().totalPages,
  );
  const candidates = () => (first().totalPages > 1 ? first().items : notInLibrary(first().items));

  return (
    <ResultsState
      items={candidates()}
      empty="No other movies or shows found."
      fallback={
        <div class="poster-grid">
          <Repeat count={paging.requested() * CATALOG_PAGE_SIZE}>
            {() => <PosterCardSkeleton />}
          </Repeat>
        </div>
      }
    >
      <PagedGrid
        pages={paging.pages()}
        hasMore={paging.hasMore()}
        onLoadMore={paging.loadMore}
        onRetry={(index) => revalidate(searchCatalog.keyFor(props.term, index + 1))}
        placeholder={() => (
          <Repeat count={CATALOG_PAGE_SIZE}>{() => <PosterCardSkeleton />}</Repeat>
        )}
      >
        {(index) => {
          const chunk = createMemo(() => searchCatalog(props.term, index + 1));
          return (
            <For each={notInLibrary(chunk().items)} keyed={catalogKey}>
              {(item) => <PosterCard item={item()} />}
            </For>
          );
        }}
      </PagedGrid>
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
            <PeopleResults term={value()} />
            <ResultGroup title="In your library">
              <Errored
                fallback={(error, reset) => (
                  <SectionError
                    error={error()}
                    onRetry={() => {
                      revalidate(searchLibrary.keyFor(value()));
                      reset();
                    }}
                  />
                )}
              >
                <LibraryResults term={value()} />
              </Errored>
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
