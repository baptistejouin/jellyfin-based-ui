import { useSearchParams } from '@solidjs/router';
import { createMemo, createSignal, For, Loading, Repeat, Show } from 'solid-js';

import MediaRow from '@/components/MediaRow';
import Page from '@/components/Page';
import PosterCard, { PosterCardSkeleton } from '@/components/PosterCard';
import { POSTER_COLUMNS } from '@/components/ui/Carousel';
import ResultsState from '@/components/ui/ResultsState';
import SearchField from '@/components/ui/SearchField';
import type { MediaItem } from '@/domain/media';
import type { DiscoverList } from '@/domain/request';
import { getDiscoverPage, searchCatalog } from '@/lib/queries';
import { whenVisible } from '@/lib/when-visible';

const DISCOVER_ROWS: { title: string; list: DiscoverList }[] = [
  { title: 'Trending', list: 'trending' },
  { title: 'Popular Movies', list: 'popular-movies' },
  { title: 'Popular Shows', list: 'popular-shows' },
  { title: 'Upcoming Movies', list: 'upcoming-movies' },
  { title: 'Upcoming Shows', list: 'upcoming-shows' },
];

const RESULTS_PER_PAGE = 20;

const itemKey = (item: MediaItem) => `${item.kind}-${item.id}`;

function DiscoverRow(props: { title: string; list: DiscoverList }) {
  const page = createMemo(() => getDiscoverPage(props.list, 1));

  return (
    <Loading fallback={<div class="skeleton aspect-[3/1] sm:aspect-[6/1]" />}>
      <Show when={page().items.length > 0}>
        <MediaRow title={props.title} columns={POSTER_COLUMNS}>
          <For each={page().items} keyed={itemKey}>
            {(item) => <PosterCard item={item()} />}
          </For>
        </MediaRow>
      </Show>
    </Loading>
  );
}

function SearchResults(props: { term: string }) {
  const first = createMemo(() => searchCatalog(props.term, 1));
  const [pageCount, setPageCount] = createSignal(() => (props.term, 1));
  const hasMore = () => pageCount() < first().totalPages;

  const loadMore = () => {
    if (hasMore()) setPageCount((count) => count + 1);
  };

  return (
    <ResultsState items={first().items} empty="No movies or shows match your search.">
      <div class="poster-grid">
        <Repeat count={pageCount()}>
          {(index) => {
            const chunk = createMemo(() => searchCatalog(props.term, index + 1));
            return (
              <Loading
                fallback={<Repeat count={RESULTS_PER_PAGE}>{() => <PosterCardSkeleton />}</Repeat>}
              >
                <For each={chunk().items} keyed={itemKey}>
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

export default function Request() {
  const [params, setParams] = useSearchParams<{ query?: string }>();
  const term = () => params.query?.trim() ?? '';

  return (
    <Page
      title="Request"
      heading="Request"
      actions={
        <SearchField
          label="Search movies and shows"
          value={term()}
          onSearch={(query) => setParams({ query: query || undefined })}
          class="w-full sm:w-72"
        />
      }
    >
      <Show
        when={term()}
        fallback={
          <For each={DISCOVER_ROWS}>
            {(row) => <DiscoverRow title={row.title} list={row.list} />}
          </For>
        }
      >
        {(value) => <SearchResults term={value()} />}
      </Show>
    </Page>
  );
}
