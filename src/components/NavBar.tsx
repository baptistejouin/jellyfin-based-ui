import CirclePlus from '@lucide/solid/icons/circle-plus';
import Film from '@lucide/solid/icons/film';
import Heart from '@lucide/solid/icons/heart';
import House from '@lucide/solid/icons/house';
import Tv from '@lucide/solid/icons/tv';
import { useNavigate, useSearchParams } from '@solidjs/router';
import { For, onSettled } from 'solid-js';

import NavIcon from './ui/NavIcon';
import SearchField from './ui/SearchField';
import UserMenu from './UserMenu';

const NAV_LINKS = [
  { href: '/', label: 'Home', icon: House },
  { href: '/movies', label: 'Movies', icon: Film },
  { href: '/shows', label: 'Shows', icon: Tv },
  { href: '/favorites', label: 'Favorites', icon: Heart },
  { href: '/request', label: 'Request', icon: CirclePlus },
] as const;

export default function NavBar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams<{ q?: string }>();
  let header: HTMLElement | undefined;

  onSettled(() => {
    const observer = new ResizeObserver(([entry]) => {
      document.documentElement.style.setProperty(
        '--header-height',
        `${entry.borderBoxSize[0].blockSize}px`,
      );
    });
    if (header) observer.observe(header);
    return () => observer.disconnect();
  });

  const search = (q: string) => navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');

  return (
    <header ref={header} class="relative z-40 [text-shadow:0_1px_8px_rgb(0_0_0/0.6)]">
      <nav class="page-x flex items-center gap-4 py-3 md:h-16 md:gap-8 md:py-0">
        <div class="-ml-3 hidden items-center gap-1 md:flex lg:gap-3">
          <For each={NAV_LINKS}>
            {(link) => (
              <a
                href={link.href}
                data-label={link.label}
                class={[
                  'inline-flex flex-col items-center px-3 py-2',
                  'text-sm font-medium text-neutral-300 transition hover:text-white',
                  'after:invisible after:h-0 after:overflow-hidden after:font-bold after:content-[attr(data-label)]',
                  'aria-[current=page]:font-bold aria-[current=page]:text-white',
                  "data-active:not-[[href='/']]:font-bold data-active:not-[[href='/']]:text-white",
                ]}
              >
                {link.label}
              </a>
            )}
          </For>
        </div>

        <div class="flex flex-1 items-center justify-end gap-3">
          <SearchField
            label="Search library"
            value={searchParams.q ?? ''}
            onSearch={search}
            class="flex-1 md:w-64 md:flex-none lg:w-72"
          />

          <UserMenu />
        </div>
      </nav>
    </header>
  );
}

export function TabBar() {
  return (
    <nav class="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-900 bg-neutral-950 pb-[env(safe-area-inset-bottom)] md:hidden">
      <div class="grid grid-cols-5">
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
