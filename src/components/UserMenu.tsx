import { revalidate } from '@solidjs/router';
import { createSignal, Errored, Loading, Show, useContext } from 'solid-js';

import type { User } from '@/domain/user';
import { useReportError } from '@/lib/errors';
import { refreshLibrary } from '@/lib/mutations';
import { getCurrentUser } from '@/lib/queries';
import { dashboardUrl } from '@/lib/routes';
import { SessionContext } from '@/lib/session';
import Avatar from './ui/Avatar';
import Menu, { MenuItem, menuItemClass, MenuSeparator } from './ui/Menu';
import OutboundLink from './ui/OutboundLink';

const REFRESH_LABELS = {
  idle: 'Refresh library',
  pending: 'Starting scan…',
  started: 'Library scan started',
  failed: "Couldn't start the scan",
};

type RefreshState = keyof typeof REFRESH_LABELS;

function AccountMenu(props: { user?: User | null; onRetry?: () => void }) {
  const session = useContext(SessionContext);
  const [refresh, setRefresh] = createSignal<RefreshState>('idle');

  const startRefresh = async () => {
    setRefresh('pending');
    try {
      await refreshLibrary();
      setRefresh('started');
    } catch {
      setRefresh('failed');
    }
    setTimeout(() => setRefresh('idle'), 3000);
  };

  return (
    <Menu
      label="Account menu"
      triggerClass="block rounded-lg transition outline-none hover:ring-2 hover:ring-white/25 focus-visible:ring-2 focus-visible:ring-white"
      trigger={
        <Avatar
          src={props.user?.avatarUrl}
          name={props.user?.name ?? '?'}
          class="size-10 rounded-lg text-base text-neutral-400"
        />
      }
    >
      <Show
        when={props.user}
        fallback={
          <>
            <p class="px-4 py-2 text-sm text-neutral-400">Couldn't load your account.</p>
            <MenuItem onClick={() => props.onRetry?.()}>Try again</MenuItem>
          </>
        }
      >
        {(user) => <p class="truncate px-4 py-2 text-sm font-medium">{user().name}</p>}
      </Show>
      <MenuSeparator />

      <Show when={props.user?.isAdmin}>
        <MenuItem disabled={refresh() !== 'idle'} onClick={startRefresh}>
          {REFRESH_LABELS[refresh()]}
        </MenuItem>
        <OutboundLink role="menuitem" class={menuItemClass} href={dashboardUrl()}>
          Jellyfin dashboard
        </OutboundLink>
        <MenuSeparator />
      </Show>

      <MenuItem onClick={session.signOut}>Sign out</MenuItem>
    </Menu>
  );
}

export default function UserMenu() {
  const session = useContext(SessionContext);

  return (
    <Errored
      fallback={(error, reset) => {
        useReportError('account', error);
        return (
          <AccountMenu
            onRetry={() => {
              revalidate(getCurrentUser.key);
              reset();
            }}
          />
        );
      }}
    >
      <Loading fallback={<div class="size-10 rounded-lg bg-neutral-800" />}>
        <AccountMenu user={session.user()} />
      </Loading>
    </Errored>
  );
}
