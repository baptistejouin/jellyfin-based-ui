import { useSearchParams } from '@solidjs/router';
import { createMemo } from 'solid-js';

import type { LibrarySort, MediaKind } from '../domain/media';
import { defaultOrder, parseOrder, parseSort } from '../lib/library-sort';
import { getLibraryItems } from '../lib/queries';
import { newSeed } from '../lib/shuffle';
import Page from './Page';
import PosterGrid from './PosterGrid';
import ResultsState from './ui/ResultsState';
import SortControl from './SortControl';

export default function LibraryPage(props: { title: string; kind: MediaKind }) {
  const [params, setParams] = useSearchParams<{ sort?: string; order?: string; seed?: string }>();
  const sort = () => parseSort(params.sort);
  const order = () => parseOrder(params.order, sort());
  const seed = () => (sort() === 'random' ? Number(params.seed) || 0 : 0);

  const items = createMemo(() => getLibraryItems(props.kind, sort(), order(), seed()));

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

  return (
    <Page
      title={props.title}
      heading={props.title}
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
      <ResultsState items={items()} empty="Nothing here yet.">
        <PosterGrid items={items()} />
      </ResultsState>
    </Page>
  );
}
