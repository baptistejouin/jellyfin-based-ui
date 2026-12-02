import { useSearchParams } from '@solidjs/router';
import { createMemo, For, isPending, Loading, Show } from 'solid-js';

import { formatDuration } from '../lib/format';
import { getEpisodes, getSeasons } from '../lib/queries';
import Carousel from './ui/Carousel';
import PlayableCard from './PlayableCard';
import SeasonPicker from './SeasonPicker';
import Section from './ui/Section';

export default function SeasonEpisodes(props: { seriesId: string }) {
  const [searchParams] = useSearchParams<{ season?: string }>();
  const seasons = createMemo(() => getSeasons(props.seriesId));

  const selectedSeason = createMemo(() => {
    const all = seasons();
    return (
      all.find((season) => String(season.number) === searchParams.season) ??
      all.find((season) => season.unplayedCount > 0) ??
      all[0]
    );
  });

  const episodes = createMemo(() => {
    const season = selectedSeason();
    return season ? getEpisodes(props.seriesId, season.id) : [];
  });

  return (
    <Section title="Episodes">
      <SeasonPicker
        seasons={seasons()}
        selectedId={selectedSeason()?.id}
        hrefFor={(season) => `?season=${season.number}`}
      />
      <Loading fallback={<div class="skeleton aspect-5/1" />}>
        <div class={['transition-opacity', { 'opacity-50': isPending(() => episodes()) }]}>
          <Carousel label="episodes">
            <For each={episodes()} keyed={(episode) => episode.id}>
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
            </For>
          </Carousel>
        </div>
      </Loading>
    </Section>
  );
}
