import { createMemo, For, Repeat, Show } from 'solid-js';

import type { MediaItem, MediaKind } from '@/domain/media';
import PosterCard, { PosterCardSkeleton } from '@/components/cards/PosterCard';
import Section from '@/components/ui/Section';

const SECTIONS: { title: string; kind: MediaKind }[] = [
  { title: 'Movies', kind: 'movie' },
  { title: 'Shows', kind: 'series' },
];

export type MediaCounts = Record<MediaKind, number>;

function groupByKind(items: MediaItem[]): Record<MediaKind, MediaItem[]> {
  const groups: Record<MediaKind, MediaItem[]> = { movie: [], series: [] };
  for (const item of items) groups[item.kind].push(item);
  return groups;
}

export function countByKind(items: MediaItem[]): MediaCounts {
  const groups = groupByKind(items);
  return { movie: groups.movie.length, series: groups.series.length };
}

export function MediaSectionsSkeleton(props: { counts: MediaCounts }) {
  return (
    <div class="space-y-10">
      <For each={SECTIONS}>
        {(section) => (
          <Show when={props.counts[section.kind] > 0}>
            <Section title={section.title} count={props.counts[section.kind]}>
              <div class="poster-grid">
                <Repeat count={props.counts[section.kind]}>{() => <PosterCardSkeleton />}</Repeat>
              </div>
            </Section>
          </Show>
        )}
      </For>
    </div>
  );
}

export default function MediaSections(props: { items: MediaItem[] }) {
  const byKind = createMemo(() => groupByKind(props.items));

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
