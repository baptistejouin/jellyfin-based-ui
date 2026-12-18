import { revalidate } from '@solidjs/router';
import { Errored, Loading, Show, useContext } from 'solid-js';

import type { User } from '@/domain/user';
import { useReportError } from '@/utils/errors';
import { getCurrentUser } from '@/lib/queries';
import { dashboardUrl } from '@/lib/routes';
import { SessionContext } from '@/lib/session';
import Avatar from '@/components/ui/Avatar';
import Menu, { MenuItem, menuItemClass, MenuSeparator } from '@/components/ui/Menu';
import OutboundLink from '@/components/ui/OutboundLink';
import RequestAllowances from './RequestAllowances';
import { REFRESH_LABELS, useLibraryRefresh } from './use-library-refresh';

function AccountMenu(props: { user?: User | null; onRetry?: () => void }) {
  const session = useContext(SessionContext);
  const refresh = useLibraryRefresh();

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
      <RequestAllowances />

      <Show when={props.user?.isAdmin}>
        <MenuItem disabled={refresh.state() !== 'idle'} onClick={refresh.start}>
          {REFRESH_LABELS[refresh.state()]}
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
