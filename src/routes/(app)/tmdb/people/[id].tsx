import { defineFileRoute } from '@solidjs/router/fs';
import { Title } from '@solidjs/meta';
import { useParams } from '@solidjs/router';
import { createMemo } from 'solid-js';

import MediaSections from '@/components/library/MediaSections';
import PersonHeader from '@/components/credits/PersonHeader';
import ResultsState from '@/components/ui/ResultsState';
import { getCatalogFilmography, getCatalogPerson } from '@/lib/queries';

export const route = defineFileRoute('/tmdb/people/:id', {
  preload: ({ params }) => {
    void getCatalogPerson(params.id);
    void getCatalogFilmography(params.id);
  },
});

export default function CatalogPersonDetail() {
  const params = useParams<{ id: string }>();
  const person = createMemo(() => getCatalogPerson(params.id));
  const filmography = createMemo(() => getCatalogFilmography(params.id));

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
