import { defineFileRoute } from '@solidjs/router/fs';
import { createMemo } from 'solid-js';

import MediaSections from '@/components/library/MediaSections';
import Page from '@/components/layout/Page';
import ResultsState from '@/components/ui/ResultsState';
import { getFavorites } from '@/lib/queries';

export const route = defineFileRoute('/favorites', {
  preload: () => {
    void getFavorites();
  },
});

export default function Favorites() {
  const favorites = createMemo(() => getFavorites());

  return (
    <Page title="Favorites" heading="Favorites">
      <ResultsState
        items={favorites()}
        empty="No favorites yet. Tap the heart on a movie or show to add it here."
      >
        <MediaSections items={favorites()} />
      </ResultsState>
    </Page>
  );
}
