import { revalidate } from '@solidjs/router';
import { createMemo, Errored, Loading, Show, useContext } from 'solid-js';

import type { RequestAllowance } from '@/domain/request';
import type { User } from '@/domain/user';
import { optional, useReportError } from '@/lib/errors';
import { getCurrentUser, getRequestAccount } from '@/lib/queries';
import { dashboardUrl } from '@/lib/routes';
import { SessionContext } from '@/lib/session';
import Avatar from '@/components/ui/Avatar';
import Menu, { MenuItem, menuItemClass, MenuLabel, MenuSeparator } from '@/components/ui/Menu';
import OutboundLink from '@/components/ui/OutboundLink';
import { REFRESH_LABELS, useLibraryRefresh } from './use-library-refresh';

function allowanceLabel(allowance: RequestAllowance, unit: string): string {
  if (!allowance.allowed) return 'Not allowed';
  if (!allowance.quota) return 'Unlimited';
  return `${allowance.quota.remaining} of ${allowance.quota.limit}${unit} left`;
}

function periodLabel(days: number | undefined): string | undefined {
  if (!days) return undefined;
  return days === 1 ? 'per day' : `per ${days} days`;
}

function AllowanceRow(props: { label: string; allowance: RequestAllowance; unit?: string }) {
  return (
    <div class="flex items-baseline justify-between gap-3 px-4 py-1 text-sm">
      <span class="text-neutral-400">{props.label}</span>
      <span
        class={[
          'text-right',
          props.allowance.quota?.remaining === 0 || !props.allowance.allowed
            ? 'text-neutral-500'
            : 'text-neutral-200',
        ]}
      >
        {allowanceLabel(props.allowance, props.unit ?? '')}
        <Show when={props.allowance.allowed && periodLabel(props.allowance.quota?.days)}>
          {(period) => <span class="block text-xs text-neutral-500">{period()}</span>}
        </Show>
      </span>
    </div>
  );
}

function RequestAllowances() {
  const account = createMemo(() => optional(getRequestAccount(), 'request-account'));

  return (
    <Loading fallback={<div class="mx-4 my-2 h-12 animate-pulse rounded bg-neutral-800" />}>
      <Show when={account()}>
        {(account) => (
          <div>
            <MenuLabel>Requests</MenuLabel>
            <AllowanceRow label="Movies" allowance={account().movie} />
            <AllowanceRow label="Series" allowance={account().series} unit=" seasons" />
            <MenuSeparator />
          </div>
        )}
      </Show>
    </Loading>
  );
}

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
