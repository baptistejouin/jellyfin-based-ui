import { defineFileRoute } from '@solidjs/router/fs';
import LibraryPage from '@/components/library/LibraryPage';
import { preloadLibraryPage } from '@/lib/library-pages';

export const route = defineFileRoute('/movies', {
  preload: ({ location }) => preloadLibraryPage('movie', location.query),
});

export default function Movies() {
  return <LibraryPage title="Movies" heading="Library Movies" kind="movie" />;
}
