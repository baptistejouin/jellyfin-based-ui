import { useNavigate, useSearchParams } from '@solidjs/router';
import { createSignal, Loading } from 'solid-js';

import UserMenu from './UserMenu';

export default function NavBar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams<{ q?: string }>();
  const [query, setQuery] = createSignal(() => searchParams.q ?? '');

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const q = query().trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <header class="sticky top-0 z-40 border-b border-neutral-900 bg-neutral-950/80 backdrop-blur">
      <nav class="mx-auto flex max-w-screen-2xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:h-16 sm:flex-nowrap sm:gap-6 sm:px-6 sm:py-0">
        <a href="/" class="text-lg font-semibold tracking-tight">
          Jellyfin
        </a>

        <div class="flex items-center gap-1 text-sm">
          <a
            href="/"
            class="rounded-md px-3 py-1.5 text-neutral-400 transition hover:text-white aria-[current=page]:text-white"
          >
            Home
          </a>
          <a
            href="/request"
            class="rounded-md px-3 py-1.5 text-neutral-400 transition hover:text-white data-active:text-white"
          >
            Request
          </a>
        </div>

        <form
          class="order-last w-full sm:order-none sm:ml-auto sm:max-w-xs"
          role="search"
          onSubmit={submit}
        >
          <input
            type="search"
            placeholder="Search library"
            aria-label="Search library"
            class="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-sm outline-none placeholder:text-neutral-500 focus:border-neutral-600"
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
          />
        </form>

        <div class="ml-auto sm:ml-0">
          <Loading fallback={<div class="size-8 rounded-full bg-neutral-800" />}>
            <UserMenu />
          </Loading>
        </div>
      </nav>
    </header>
  );
}
