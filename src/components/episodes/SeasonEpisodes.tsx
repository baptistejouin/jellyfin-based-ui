import { revalidate } from '@solidjs/router';
import { Errored, For, isPending, Loading, Show } from 'solid-js';

import type { EpisodeSlot, SeasonTab } from '@/components/episodes/episodes';
import { formatDuration } from '@/utils/format';
import { getCatalogEpisodes, getCatalogSeasons, getEpisodes, getSeasons } from '@/lib/queries';
import SectionError from '@/components/layout/SectionError';
import InlineError from '@/components/ui/InlineError';
import MissingEpisodeCard from '@/components/cards/MissingEpisodeCard';
import PlayableCard from '@/components/cards/PlayableCard';
import SeasonPicker from './SeasonPicker';
import { useSeasonEpisodes } from './use-season-episodes';
import Carousel from '@/components/ui/Carousel';
import EmptyState from '@/components/ui/EmptyState';
import Section from '@/components/ui/Section';

function RowSkeleton() {
  return <div class="skeleton aspect-5/1" />;
}

function SeasonTabs(props: { tabs: SeasonTab[]; selected?: string }) {
  return (
    <SeasonPicker
      seasons={props.tabs.map((tab) => ({
        param: tab.param,
        name: tab.name,
        available: tab.library !== undefined,
      }))}
      selected={props.selected}
      hrefFor={(param) => `?season=${encodeURIComponent(param)}`}
    />
  );
}

function EpisodeRow(props: { slots: EpisodeSlot[]; start: { key: string; index: number } }) {
  return (
    <Show
      when={props.slots.length > 0}
      fallback={<EmptyState text="No episodes in this season yet." />}
    >
      <Carousel label="episodes" start={props.start}>
        <For each={props.slots} keyed={(slot) => slot.key}>
          {(slot) => (
            <Show when={slot().episode} fallback={<MissingEpisodeCard episode={slot().missing!} />}>
              {(episode) => (
                <PlayableCard
                  id={episode().id}
                  title={episode().title}
                  imageUrl={episode().thumbUrl}
                  imageBlurhash={episode().thumbBlurhash}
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
    </Show>
  );
}

function Episodes(props: { seriesId: string; tmdbId?: string }) {
  const season = useSeasonEpisodes(
    () => props.seriesId,
    () => props.tmdbId,
  );

  return (
    <Show when={season.hasSeasons()} fallback={<EmptyState text="No episodes yet." />}>
      <Loading
        fallback={<SeasonTabs tabs={season.libraryTabs()} selected={season.selected()?.param} />}
      >
        <SeasonTabs tabs={season.tabs()} selected={season.selected()?.param} />
      </Loading>
      <Loading fallback={<RowSkeleton />}>
        <div
          class={['transition-opacity', { 'opacity-50': isPending(() => season.librarySlots()) }]}
        >
          <Loading
            on={season.selected()?.param}
            fallback={
              <Show when={season.selected()?.library} fallback={<RowSkeleton />}>
                <EpisodeRow
                  slots={season.librarySlots()}
                  start={season.startIn(season.librarySlots())}
                />
              </Show>
            }
          >
            <Show when={season.catalogError()}>
              <InlineError
                class="mb-3"
                message="Couldn't load missing seasons and episodes."
                onRetry={() => revalidate([getCatalogSeasons.key, getCatalogEpisodes.key])}
              />
            </Show>
            <EpisodeRow slots={season.slots()} start={season.startIn(season.slots())} />
          </Loading>
        </div>
      </Loading>
    </Show>
  );
}

export default function SeasonEpisodes(props: { seriesId: string; tmdbId?: string }) {
  return (
    <Section title="Episodes">
      <Errored
        fallback={(error, reset) => (
          <SectionError
            error={error()}
            onRetry={() => {
              revalidate([getSeasons.key, getEpisodes.key]);
              reset();
            }}
          />
        )}
      >
        <Loading fallback={<div class="skeleton aspect-5/1" />}>
          <Episodes seriesId={props.seriesId} tmdbId={props.tmdbId} />
        </Loading>
      </Errored>
    </Section>
  );
}
