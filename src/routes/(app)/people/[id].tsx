import { Title } from '@solidjs/meta';
import { useParams } from '@solidjs/router';
import { createMemo } from 'solid-js';

import MediaSections from '../../../components/MediaSections';
import PersonHeader from '../../../components/PersonHeader';
import ResultsState from '../../../components/ui/ResultsState';
import { getFilmography, getPersonDetails } from '../../../lib/queries';

export default function PersonDetail() {
  const params = useParams<{ id: string }>();
  const person = createMemo(() => getPersonDetails(params.id));
  const filmography = createMemo(() => getFilmography(params.id));

  return (
    <main class="page-narrow pb-12">
      <Title>{`${person().name} · Jellyfin`}</Title>
      <div class="page-x space-y-12 pt-8">
        <PersonHeader person={person()} />
        <ResultsState items={filmography()} empty="Nothing in your library features this person.">
          <MediaSections items={filmography()} />
        </ResultsState>
      </div>
    </main>
  );
}
