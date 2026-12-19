import { revalidate, useSearchParams } from '@solidjs/router';
import { createMemo, createSignal, For, Repeat } from 'solid-js';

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

const loadedPages = new Map<string, number>();

export default function LibraryPage(props: { title: string; heading: string; kind: MediaKind }) {
  const [params, setParams] = useSearchParams<{ sort?: string; order?: string; seed?: string }>();
  const sort = () => parseSort(params.sort);
  const order = () => parseOrder(params.order, sort());
  const seed = () => (sort() === 'random' ? Number(params.seed) || 0 : 0);

  const pageAt = (page: number) => getLibraryPage(props.kind, sort(), order(), seed(), page);
  const first = createMemo(() => pageAt(0));
  const listKey = createMemo(() => `${props.kind}|${sort()}|${order()}|${seed()}`);
  const [pageCount, setPageCount] = createSignal(() => loadedPages.get(listKey()) ?? 1);
  const visiblePages = () =>
    Math.max(1, Math.min(pageCount(), Math.ceil(first().total / LIBRARY_PAGE_SIZE)));
  const hasMore = () => visiblePages() * LIBRARY_PAGE_SIZE < first().total;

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

  const loadMore = () => {
    if (!hasMore()) return;
    const next = visiblePages() + 1;
    loadedPages.set(listKey(), next);
    setPageCount(next);
  };

  const retryPage = (page: number) => {
    revalidate(libraryPageKey(props.kind, sort(), order(), seed(), page));
    loadedPages.set(listKey(), visiblePages());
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
      <ResultsState items={first().items} empty="Nothing here yet.">
        <PagedGrid
          pages={visiblePages()}
          hasMore={hasMore()}
          onLoadMore={loadMore}
          onRetry={retryPage}
          onPageError={(page) => loadedPages.set(listKey(), page)}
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
