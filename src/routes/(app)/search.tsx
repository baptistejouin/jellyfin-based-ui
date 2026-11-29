import { useSearchParams } from '@solidjs/router';
import { createMemo, Show } from 'solid-js';

import MediaSections from '../../components/MediaSections';
import Page from '../../components/Page';
import ResultsState from '../../components/ui/ResultsState';
import { searchLibrary } from '../../lib/queries';

function SearchResults(props: { term: string }) {
  const results = createMemo(() => searchLibrary(props.term));

  return (
    <ResultsState items={results()} empty="No movies or shows match your search.">
      <MediaSections items={results()} />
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
          <p class="text-sm text-neutral-500">Search your movies and shows from the bar above.</p>
        }
      >
        {(value) => <SearchResults term={value()} />}
      </Show>
    </Page>
  );
}
