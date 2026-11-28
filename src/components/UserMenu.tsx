import { createSignal, onSettled, Show, useContext } from 'solid-js';

import { SessionContext } from '../lib/session';
import * as jellyfin from '../services/jellyfin';

const REFRESH_LABELS = {
  idle: 'Refresh library',
  pending: 'Starting scan…',
  started: 'Library scan started',
  failed: "Couldn't start the scan",
};

type RefreshState = keyof typeof REFRESH_LABELS;

const itemClass =
  'block w-full px-4 py-2 text-left text-sm text-neutral-300 transition hover:bg-neutral-800 hover:text-white disabled:opacity-50';

export default function UserMenu() {
  const session = useContext(SessionContext);
  const [open, setOpen] = createSignal(false);
  const [refresh, setRefresh] = createSignal<RefreshState>('idle');
  let root: HTMLDivElement | undefined;

  onSettled(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (root && !root.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  });

  const refreshLibrary = async () => {
    setRefresh('pending');
    try {
      await jellyfin.refreshLibrary();
      setRefresh('started');
    } catch {
      setRefresh('failed');
    }
    setTimeout(() => setRefresh('idle'), 3000);
  };

  return (
    <div class="relative shrink-0" ref={root}>
      <button
        type="button"
        class="grid size-8 place-items-center overflow-hidden rounded-full bg-neutral-800 text-sm font-medium ring-offset-2 ring-offset-neutral-950 transition hover:ring-2 hover:ring-neutral-600"
        aria-haspopup="menu"
        aria-expanded={open() ? 'true' : 'false'}
        aria-label="Account menu"
        onClick={() => setOpen((v) => !v)}
      >
        <Show
          when={session.user()?.avatarUrl}
          fallback={session.user()?.name.charAt(0).toUpperCase()}
        >
          {(url) => <img src={url()} alt="" class="size-full object-cover" />}
        </Show>
      </button>

      <Show when={open()}>
        <div
          role="menu"
          class="absolute right-0 mt-2 w-56 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 py-1 shadow-xl"
        >
          <p class="truncate px-4 py-2 text-sm font-medium">{session.user()?.name}</p>
          <div class="my-1 border-t border-neutral-800" />

          <Show when={session.user()?.isAdmin}>
            <button
              type="button"
              role="menuitem"
              class={itemClass}
              disabled={refresh() !== 'idle'}
              onClick={refreshLibrary}
            >
              {REFRESH_LABELS[refresh()]}
            </button>
            <a
              role="menuitem"
              class={itemClass}
              href={jellyfin.dashboardUrl()}
              target="_blank"
              rel="noopener"
            >
              Jellyfin dashboard
            </a>
            <div class="my-1 border-t border-neutral-800" />
          </Show>

          <button type="button" role="menuitem" class={itemClass} onClick={session.signOut}>
            Sign out
          </button>
        </div>
      </Show>
    </div>
  );
}
