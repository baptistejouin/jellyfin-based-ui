import { createMemo, For, Loading, Show } from 'solid-js';

import MediaRow from '../../components/MediaRow';
import Page from '../../components/Page';
import type { MediaKind } from '../../domain/media';
import { getLibraryItems } from '../../lib/queries';

const ROWS: { title: string; kind: MediaKind; href: string }[] = [
  { title: 'Movies', kind: 'movie', href: '/movies' },
  { title: 'Shows', kind: 'series', href: '/shows' },
];

function LibraryRow(props: { title: string; kind: MediaKind; href: string }) {
  const items = createMemo(() => getLibraryItems(props.kind));

  return (
    <Loading fallback={<div class="aspect-[5/1] animate-pulse rounded-lg bg-neutral-900/60" />}>
      <Show when={items().length > 0}>
        <MediaRow title={props.title} items={items()} href={props.href} />
      </Show>
    </Loading>
  );
}

export default function Home() {
  return (
    <Page title="Home">
      <For each={ROWS}>
        {(row) => <LibraryRow title={row.title} kind={row.kind} href={row.href} />}
      </For>
    </Page>
  );
}
