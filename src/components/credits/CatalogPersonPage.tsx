import { Title } from '@solidjs/meta';
import { createMemo } from 'solid-js';

import MediaSections from '@/components/library/MediaSections';
import ResultsState from '@/components/ui/ResultsState';
import { getCatalogFilmography, getCatalogPerson } from '@/lib/queries';
import PersonHeader from './PersonHeader';

export default function CatalogPersonPage(props: { tmdbId: string }) {
  const person = createMemo(() => getCatalogPerson(props.tmdbId));
  const filmography = createMemo(() => getCatalogFilmography(props.tmdbId));

  return (
    <main class="page-narrow pb-12">
      <Title>{`${person().name} · Jellyfin`}</Title>
      <div class="page-x space-y-12 pt-8">
        <PersonHeader person={person()} />
        <ResultsState items={filmography()} empty="No movies or shows found for this person.">
          <MediaSections items={filmography()} />
        </ResultsState>
      </div>
    </main>
  );
}
