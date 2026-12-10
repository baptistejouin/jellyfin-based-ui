import { defineFileRoute } from '@solidjs/router/fs';
import LibraryPage from '@/components/library/LibraryPage';
import { preloadLibraryPage } from '@/lib/library-pages';

export const route = defineFileRoute('/shows', {
  preload: ({ location }) => preloadLibraryPage('series', location.query),
});

export default function Shows() {
  return <LibraryPage title="Shows" heading="Library Shows" kind="series" />;
}
