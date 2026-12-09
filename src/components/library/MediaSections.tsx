import { createMemo, For, Show } from 'solid-js';

import type { MediaItem, MediaKind } from '@/domain/media';
import PosterCard from '@/components/cards/PosterCard';
import Section from '@/components/ui/Section';

const SECTIONS: { title: string; kind: MediaKind }[] = [
  { title: 'Movies', kind: 'movie' },
  { title: 'Shows', kind: 'series' },
];

export default function MediaSections(props: { items: MediaItem[] }) {
  const byKind = createMemo(() => {
    const groups: Record<MediaKind, MediaItem[]> = { movie: [], series: [] };
    for (const item of props.items) groups[item.kind].push(item);
    return groups;
  });

  return (
    <div class="space-y-10">
      <For each={SECTIONS}>
        {(section) => (
          <Show when={byKind()[section.kind].length > 0}>
            <Section title={section.title} count={byKind()[section.kind].length}>
              <div class="poster-grid">
                <For each={byKind()[section.kind]} keyed={(item) => item.id}>
                  {(item) => <PosterCard item={item()} />}
                </For>
              </div>
            </Section>
          </Show>
        )}
      </For>
    </div>
  );
}
