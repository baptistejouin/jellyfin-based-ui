import Film from '@lucide/solid/icons/film';
import Heart from '@lucide/solid/icons/heart';
import House from '@lucide/solid/icons/house';
import Tv from '@lucide/solid/icons/tv';
import { For, onSettled } from 'solid-js';

import SearchBox from '@/components/search/SearchBox';
import UserMenu from './UserMenu';

const NAV_LINKS = [
  { href: '/', label: 'Home', icon: House },
  { href: '/movies', label: 'Movies', icon: Film },
  { href: '/shows', label: 'Shows', icon: Tv },
  { href: '/favorites', label: 'Favorites', icon: Heart },
] as const;

export default function NavBar() {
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

  return (
    <header ref={header} class="relative z-50 [text-shadow:0_1px_8px_rgb(0_0_0/0.6)]">
      <nav class="page-x flex h-16 items-center gap-4 md:gap-8">
        <div class="-ml-3 hidden items-center gap-1 md:flex lg:gap-3">
          <For each={NAV_LINKS}>
            {(link) => (
              <a
                href={link.href}
                class={[
                  'relative rounded-lg px-3 py-2 text-sm font-semibold text-neutral-300 transition outline-none',
                  'hover:text-white focus-visible:ring-2 focus-visible:ring-white',
                  'after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-white after:opacity-0 after:transition',
                  'aria-[current=page]:text-white aria-[current=page]:after:opacity-100',
                  "data-active:not-[[href='/']]:text-white data-active:not-[[href='/']]:after:opacity-100",
                ]}
              >
                {link.label}
              </a>
            )}
          </For>
        </div>

        <div class="flex flex-1 items-center justify-end gap-3">
          <SearchBox class="flex-1 md:w-64 md:flex-none lg:w-72" />

          <UserMenu />
        </div>
      </nav>
    </header>
  );
}

export function TabBar() {
  return (
    <nav class="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-900 bg-neutral-950 pb-[env(safe-area-inset-bottom)] md:hidden">
      <div class="grid grid-cols-4">
        <For each={NAV_LINKS}>
          {(link) => (
            <a
              href={link.href}
              class="flex flex-col items-center gap-1 pt-2.5 pb-2 text-[0.6875rem] font-semibold text-neutral-500 transition outline-none focus-visible:text-neutral-300 aria-[current=page]:text-white data-active:not-[[href='/']]:text-white"
            >
              <link.icon class="size-6" stroke-width={1.75} aria-hidden="true" />
              {link.label}
            </a>
          )}
        </For>
      </div>
    </nav>
  );
}
