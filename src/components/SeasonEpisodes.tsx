import { useSearchParams } from '@solidjs/router';
import { createMemo, For, isPending, Loading } from 'solid-js';

import { getEpisodes, getSeasons } from '../lib/queries';
import Carousel from './ui/Carousel';
import EpisodeCard from './EpisodeCard';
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
      <Loading fallback={<div class="skeleton aspect-[5/1]" />}>
        <div class={['transition-opacity', { 'opacity-50': isPending(() => episodes()) }]}>
          <Carousel label="episodes">
            <For each={episodes()} keyed={(episode) => episode.id}>
              {(episode) => <EpisodeCard episode={episode()} />}
            </For>
          </Carousel>
        </div>
      </Loading>
    </Section>
  );
}
