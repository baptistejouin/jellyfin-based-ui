import { revalidate, useSearchParams } from '@solidjs/router';
import { createMemo, For, Repeat } from 'solid-js';

import type { LibrarySort, MediaKind } from '@/domain/media';
import {
  defaultOrder,
  getLibraryPage,
  LIBRARY_PAGE_SIZE,
  libraryPageKey,
  parseOrder,
  parseSort,
} from '@/lib/library-pages';
import { newSeed } from '@/utils/shuffle';
import Page from '@/components/layout/Page';
import PosterCard, { PosterCardSkeleton } from '@/components/cards/PosterCard';
import ResultsState from '@/components/ui/ResultsState';
import PagedGrid from './PagedGrid';
import SortControl from './SortControl';
import { useLoadedPages } from './use-loaded-pages';

export default function LibraryPage(props: { title: string; heading: string; kind: MediaKind }) {
  const [params, setParams] = useSearchParams<{ sort?: string; order?: string; seed?: string }>();
  const sort = () => parseSort(params.sort);
  const order = () => parseOrder(params.order, sort());
  const seed = () => (sort() === 'random' ? Number(params.seed) || 0 : 0);

  const pageAt = (page: number) => getLibraryPage(props.kind, sort(), order(), seed(), page);
  const first = createMemo(() => pageAt(0));
  const paging = useLoadedPages(
    () => ['library', props.kind, sort(), order(), seed()],
    () => Math.ceil(first().total / LIBRARY_PAGE_SIZE),
  );

  const changeSort = (next: LibrarySort) =>
    setParams({
      sort: next === 'name' ? undefined : next,
      order: undefined,
      seed: next === 'random' ? newSeed() : undefined,
    });

  const toggleOrder = () => {
    const next = order() === 'asc' ? 'desc' : 'asc';
    setParams({ order: next === defaultOrder(sort()) ? undefined : next });
  };

  const retryPage = (page: number) => {
    revalidate(libraryPageKey(props.kind, sort(), order(), seed(), page));
    paging.remember(paging.pages());
  };

  return (
    <Page
      title={props.title}
      heading={props.heading}
      actions={
        <SortControl
          sort={sort()}
          order={order()}
          onSort={changeSort}
          onToggleOrder={toggleOrder}
          onShuffle={() => setParams({ seed: newSeed() })}
        />
      }
    >
      <ResultsState
        items={first().items}
        empty="Nothing here yet."
        fallback={
          <div class="poster-grid">
            <Repeat count={paging.requested() * LIBRARY_PAGE_SIZE}>
              {() => <PosterCardSkeleton />}
            </Repeat>
          </div>
        }
      >
        <PagedGrid
          pages={paging.pages()}
          hasMore={paging.hasMore()}
          onLoadMore={paging.loadMore}
          onRetry={retryPage}
          onPageError={paging.remember}
          placeholder={(page) => (
            <Repeat count={Math.min(LIBRARY_PAGE_SIZE, first().total - page * LIBRARY_PAGE_SIZE)}>
              {() => <PosterCardSkeleton />}
            </Repeat>
          )}
        >
          {(page) => {
            const chunk = createMemo(() => pageAt(page));
            return (
              <For each={chunk().items} keyed={(item) => item.id}>
                {(item) => <PosterCard item={item()} />}
              </For>
            );
          }}
        </PagedGrid>
      </ResultsState>
    </Page>
  );
}
