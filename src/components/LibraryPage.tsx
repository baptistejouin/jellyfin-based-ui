import { createMemo, Loading, Show } from 'solid-js';

import type { MediaKind } from '../domain/media';
import { getLibraryItems } from '../lib/queries';
import Page from './Page';
import PosterGrid from './PosterGrid';

export default function LibraryPage(props: { title: string; kind: MediaKind }) {
  const items = createMemo(() => getLibraryItems(props.kind));

  return (
    <Page title={props.title} heading={props.title}>
      <Loading fallback={<div class="h-96 animate-pulse rounded-lg bg-neutral-900/60" />}>
        <Show
          when={items().length > 0}
          fallback={<p class="text-sm text-neutral-500">Nothing here yet.</p>}
        >
          <PosterGrid items={items()} />
        </Show>
      </Loading>
    </Page>
  );
}
