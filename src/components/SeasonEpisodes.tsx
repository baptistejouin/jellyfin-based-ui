import { useSearchParams } from '@solidjs/router';
import { createMemo, For, isPending, Loading } from 'solid-js';

import { getEpisodes, getSeasons } from '../lib/queries';
import Carousel from './Carousel';
import EpisodeCard from './EpisodeCard';
import SeasonPicker from './SeasonPicker';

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
    <section class="space-y-4">
      <h2 class="text-xl font-semibold tracking-tight">Episodes</h2>
      <SeasonPicker
        seasons={seasons()}
        selectedId={selectedSeason()?.id}
        hrefFor={(season) => `?season=${season.number}`}
      />
      <Loading fallback={<div class="aspect-[5/1] animate-pulse rounded-lg bg-neutral-900/60" />}>
        <div class={['transition-opacity', { 'opacity-50': isPending(() => episodes()) }]}>
          <Carousel label="episodes">
            <For each={episodes()} keyed={(episode) => episode.id}>
              {(episode) => <EpisodeCard episode={episode()} />}
            </For>
          </Carousel>
        </div>
      </Loading>
    </section>
  );
}
