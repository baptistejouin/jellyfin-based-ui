import { useSearchParams } from '@solidjs/router';
import { createMemo, createSignal, For, Loading, Repeat, Show } from 'solid-js';

import type { LibrarySort, MediaKind } from '@/domain/media';
import { defaultOrder, parseOrder, parseSort } from '@/lib/library-sort';
import { getLibraryPage, LIBRARY_PAGE_SIZE } from '@/lib/library-pages';
import { newSeed } from '@/lib/shuffle';
import { whenVisible } from '@/lib/when-visible';
import Page from '@/components/layout/Page';
import PosterCard, { PosterCardSkeleton } from '@/components/cards/PosterCard';
import ResultsState from '@/components/ui/ResultsState';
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
        <div class="poster-grid">
          <Repeat count={visiblePages()}>
            {(page) => {
              const chunk = createMemo(() => pageAt(page));
              return (
                <Loading
                  fallback={
                    <Repeat
                      count={Math.min(LIBRARY_PAGE_SIZE, first().total - page * LIBRARY_PAGE_SIZE)}
                    >
                      {() => <PosterCardSkeleton />}
                    </Repeat>
                  }
                >
                  <For each={chunk().items} keyed={(item) => item.id}>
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
    </Page>
  );
}
