import CirclePlus from '@lucide/solid/icons/circle-plus';
import Film from '@lucide/solid/icons/film';
import House from '@lucide/solid/icons/house';
import Tv from '@lucide/solid/icons/tv';
import { useNavigate, useSearchParams } from '@solidjs/router';
import { createSignal, For, Loading } from 'solid-js';

import NavIcon from './NavIcon';
import UserMenu from './UserMenu';

const NAV_LINKS = [
  { href: '/', label: 'Home', icon: House },
  { href: '/movies', label: 'Movies', icon: Film },
  { href: '/shows', label: 'Shows', icon: Tv },
  { href: '/request', label: 'Request', icon: CirclePlus },
] as const;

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
      <nav class="page-x flex flex-wrap items-center gap-x-4 gap-y-3 py-3 sm:h-16 sm:flex-nowrap sm:gap-6 sm:py-0">
        <a href="/" class="text-lg font-semibold tracking-tight">
          Jellyfin
        </a>

        <div class="hidden items-center gap-1 text-sm sm:flex">
          <For each={NAV_LINKS}>
            {(link) => (
              <a
                href={link.href}
                class="flex items-center gap-2 rounded-md px-3 py-1.5 text-neutral-400 transition hover:text-white aria-[current=page]:text-white data-active:not-[[href='/']]:text-white"
              >
                <NavIcon icon={link.icon} class="size-4" strokeWidth={2} />
                {link.label}
              </a>
            )}
          </For>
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

export function TabBar() {
  return (
    <nav class="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-900 bg-neutral-950/90 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
      <div class="grid grid-cols-4">
        <For each={NAV_LINKS}>
          {(link) => (
            <a
              href={link.href}
              class="flex flex-col items-center gap-1 pt-2.5 pb-2 text-[0.6875rem] font-medium text-neutral-500 aria-[current=page]:text-white data-active:not-[[href='/']]:text-white"
            >
              <NavIcon icon={link.icon} class="size-6" strokeWidth={1.75} />
              {link.label}
            </a>
          )}
        </For>
      </div>
    </nav>
  );
}
