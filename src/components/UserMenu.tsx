import { createSignal, Show, useContext } from 'solid-js';

import { SessionContext } from '../lib/session';
import * as jellyfin from '../services/jellyfin';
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

export default function UserMenu() {
  const session = useContext(SessionContext);
  const [refresh, setRefresh] = createSignal<RefreshState>('idle');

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
    <Menu
      label="Account menu"
      triggerClass="block rounded-full ring-offset-2 ring-offset-neutral-950 transition hover:ring-2 hover:ring-neutral-600"
      trigger={
        <Avatar
          src={session.user()?.avatarUrl}
          name={session.user()?.name ?? ''}
          class="size-8 rounded-full text-sm"
        />
      }
    >
      <p class="truncate px-4 py-2 text-sm font-medium">{session.user()?.name}</p>
      <MenuSeparator />

      <Show when={session.user()?.isAdmin}>
        <MenuItem disabled={refresh() !== 'idle'} onClick={refreshLibrary}>
          {REFRESH_LABELS[refresh()]}
        </MenuItem>
        <OutboundLink role="menuitem" class={menuItemClass} href={jellyfin.dashboardUrl()}>
          Jellyfin dashboard
        </OutboundLink>
        <MenuSeparator />
      </Show>

      <MenuItem onClick={session.signOut}>Sign out</MenuItem>
    </Menu>
  );
}
