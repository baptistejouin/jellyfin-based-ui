import { defineFileRoute } from '@solidjs/router/fs';
import { Title } from '@solidjs/meta';
import { useParams, useSearchParams } from '@solidjs/router';
import { createMemo, Show } from 'solid-js';

import CatalogPersonPage from '@/components/credits/CatalogPersonPage';
import { getCatalogFilmography, getCatalogPerson, getPersonTmdbId } from '@/lib/queries';

async function resolveTmdbId(id: string, source: unknown): Promise<string | undefined> {
  return source === 'catalog' ? id : getPersonTmdbId(id);
}

export const route = defineFileRoute('/people/:id', {
  preload: ({ params, location }) => {
    void resolveTmdbId(params.id, location.query.source).then((tmdbId) => {
      if (!tmdbId) return;
      void getCatalogPerson(tmdbId);
      void getCatalogFilmography(tmdbId);
    });
  },
});

export default function PersonDetail() {
  const params = useParams<{ id: string }>();
  const [searchParams] = useSearchParams<{ source?: string }>();
  const tmdbId = createMemo(() => resolveTmdbId(params.id, searchParams.source));

  return (
    <Show
      when={tmdbId()}
      fallback={
        <main class="page-x grid min-h-[60vh] place-items-center text-center">
          <Title>Person · Jellyfin</Title>
          <p class="text-lg font-medium">No details are available for this person.</p>
        </main>
      }
    >
      {(id) => <CatalogPersonPage tmdbId={id()} />}
    </Show>
  );
}
