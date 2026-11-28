import { getLibraryApi } from '@jellyfin/sdk/lib/utils/api';
import { createMemo, createSignal, onSettled, Show, useContext } from 'solid-js';

import { jellyfinBaseUrl } from '../lib/jellyfin';
import { SessionContext } from '../lib/session';

type RefreshState = 'idle' | 'pending' | 'started' | 'failed';

const itemClass =
  'block w-full px-4 py-2 text-left text-sm text-neutral-300 transition hover:bg-neutral-800 hover:text-white disabled:opacity-50';

export default function UserMenu() {
  const session = useContext(SessionContext);
  const [open, setOpen] = createSignal(false);
  const [refresh, setRefresh] = createSignal<RefreshState>('idle');
  let root: HTMLDivElement | undefined;

  const avatarUrl = createMemo(() => {
    const user = session.user();
    if (!user?.Id || !user.PrimaryImageTag) return null;
    return session.api().getUri(`/Users/${user.Id}/Images/Primary`, {
      tag: user.PrimaryImageTag,
      maxHeight: 96,
      quality: 90,
    });
  });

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
      await getLibraryApi(session.api()).refreshLibrary();
      setRefresh('started');
    } catch {
      setRefresh('failed');
    }
    setTimeout(() => setRefresh('idle'), 3000);
  };

  const refreshLabel = () =>
    ({
      idle: 'Refresh library',
      pending: 'Starting scan…',
      started: 'Library scan started',
      failed: "Couldn't start the scan",
    })[refresh()];

  return (
    <div class="relative shrink-0" ref={root}>
      <button
        type="button"
        class="grid size-8 place-items-center overflow-hidden rounded-full bg-neutral-800 text-sm font-medium ring-offset-2 ring-offset-neutral-950 transition hover:ring-2 hover:ring-neutral-600"
        aria-haspopup="menu"
        aria-expanded={open() ? "true" : "false"}
        aria-label="Account menu"
        onClick={() => setOpen((v) => !v)}
      >
        <Show when={avatarUrl()} fallback={session.user()?.Name?.charAt(0).toUpperCase()}>
          {(url) => <img src={url()} alt="" class="size-full object-cover" />}
        </Show>
      </button>

      <Show when={open()}>
        <div
          role="menu"
          class="absolute right-0 mt-2 w-56 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 py-1 shadow-xl"
        >
          <p class="truncate px-4 py-2 text-sm font-medium">{session.user()?.Name}</p>
          <div class="my-1 border-t border-neutral-800" />

          <Show when={session.isAdmin()}>
            <button
              type="button"
              role="menuitem"
              class={itemClass}
              disabled={refresh() !== 'idle'}
              onClick={refreshLibrary}
            >
              {refreshLabel()}
            </button>
            <a
              role="menuitem"
              class={itemClass}
              href={`${jellyfinBaseUrl()}/web/`}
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
