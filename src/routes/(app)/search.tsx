import { Title } from '@solidjs/meta';
import { useSearchParams } from '@solidjs/router';

export default function Search() {
  const [searchParams] = useSearchParams<{ q?: string }>();

  return (
    <main class="mx-auto max-w-screen-2xl px-4 py-10 sm:px-6">
      <Title>Search · Jellyfin</Title>
      <h1 class="text-3xl font-semibold tracking-tight">
        {searchParams.q ? `Results for “${searchParams.q}”` : 'Search'}
      </h1>
    </main>
  );
}
