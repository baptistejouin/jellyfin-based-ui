import { useSearchParams } from '@solidjs/router';
import { createMemo, For, isPending, Loading, Show } from 'solid-js';

import { mergeEpisodes, mergeSeasons } from '@/lib/episodes';
import { optional } from '@/lib/errors';
import { formatDuration } from '@/lib/format';
import {
  getCatalogEpisodes,
  getCatalogSeasons,
  getEpisodes,
  getNextEpisode,
  getSeasons,
} from '@/lib/queries';
import MissingEpisodeCard from '@/components/cards/MissingEpisodeCard';
import PlayableCard from '@/components/cards/PlayableCard';
import SeasonPicker from './SeasonPicker';
import Carousel from '@/components/ui/Carousel';
import Section from '@/components/ui/Section';

function Episodes(props: { seriesId: string; tmdbId?: string }) {
  const [searchParams] = useSearchParams<{ season?: string }>();
  const librarySeasons = createMemo(() => getSeasons(props.seriesId));
  const catalogSeasons = createMemo(() =>
    props.tmdbId ? optional(getCatalogSeasons(props.tmdbId), 'catalog-seasons') : undefined,
  );
  const nextEpisode = createMemo(() => optional(getNextEpisode(props.seriesId), 'next-episode'));
  const tabs = createMemo(() => mergeSeasons(librarySeasons(), catalogSeasons()));

  const selected = createMemo(() => {
    const all = tabs();
    return (
      all.find((tab) => tab.param === searchParams.season) ??
      all.find((tab) => tab.library && tab.library.id === nextEpisode()?.seasonId) ??
      all.find((tab) => tab.library && tab.library.unplayedCount > 0) ??
      all.find((tab) => tab.library) ??
      all[0]
    );
  });

  const libraryEpisodes = createMemo(() => {
    const season = selected()?.library;
    return season ? getEpisodes(props.seriesId, season.id) : [];
  });
  const catalogEpisodes = createMemo(() => {
    const tab = selected();
    const number = tab?.number;
    if (!props.tmdbId || !number || tab.param !== String(number)) return undefined;
    return optional(getCatalogEpisodes(props.tmdbId, number), 'catalog-episodes');
  });
  const slots = createMemo(() => mergeEpisodes(libraryEpisodes(), catalogEpisodes()));
  const start = createMemo(() => {
    const nextId = nextEpisode()?.id;
    return {
      key: `${props.seriesId}:${selected()?.param}`,
      index: Math.max(
        0,
        slots().findIndex((slot) => slot.episode?.id === nextId),
      ),
    };
  });

  return (
    <>
      <SeasonPicker
        seasons={tabs().map((tab) => ({
          param: tab.param,
          name: tab.name,
          available: tab.library !== undefined,
        }))}
        selected={selected()?.param}
        hrefFor={(param) => `?season=${encodeURIComponent(param)}`}
      />
      <Loading fallback={<div class="skeleton aspect-5/1" />}>
        <div class={['transition-opacity', { 'opacity-50': isPending(() => slots()) }]}>
          <Carousel label="episodes" start={start()}>
            <For each={slots()} keyed={(slot) => slot.key}>
              {(slot) => (
                <Show
                  when={slot().episode}
                  fallback={<MissingEpisodeCard episode={slot().missing!} />}
                >
                  {(episode) => (
                    <PlayableCard
                      id={episode().id}
                      title={episode().title}
                      imageUrl={episode().thumbUrl}
                      progress={episode().userState.progress}
                      played={episode().userState.played}
                    >
                      <h3 class="mt-2 truncate text-sm font-medium text-neutral-100">
                        <Show when={episode().number}>
                          {(number) => <span class="text-neutral-500">{number()}. </span>}
                        </Show>
                        {episode().title}
                      </h3>
                      <Show when={formatDuration(episode().runtimeMinutes)}>
                        {(runtime) => <p class="text-xs text-neutral-500">{runtime()}</p>}
                      </Show>
                      <Show when={episode().overview}>
                        {(overview) => (
                          <p class="mt-1 line-clamp-4 text-xs text-neutral-400">{overview()}</p>
                        )}
                      </Show>
                    </PlayableCard>
                  )}
                </Show>
              )}
            </For>
          </Carousel>
        </div>
      </Loading>
    </>
  );
}

export default function SeasonEpisodes(props: { seriesId: string; tmdbId?: string }) {
  return (
    <Section title="Episodes">
      <Loading fallback={<div class="skeleton aspect-5/1" />}>
        <Episodes seriesId={props.seriesId} tmdbId={props.tmdbId} />
      </Loading>
    </Section>
  );
}
