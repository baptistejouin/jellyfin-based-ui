import { For, isPending, Loading, Show } from 'solid-js';

import { formatDuration } from '@/lib/format';
import MissingEpisodeCard from '@/components/cards/MissingEpisodeCard';
import PlayableCard from '@/components/cards/PlayableCard';
import SeasonPicker from './SeasonPicker';
import { useSeasonEpisodes } from './use-season-episodes';
import Carousel from '@/components/ui/Carousel';
import Section from '@/components/ui/Section';

function Episodes(props: { seriesId: string; tmdbId?: string }) {
  const { tabs, selected, slots, start } = useSeasonEpisodes(
    () => props.seriesId,
    () => props.tmdbId,
  );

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
