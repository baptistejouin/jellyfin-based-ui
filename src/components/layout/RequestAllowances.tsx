import { revalidate } from '@solidjs/router';
import { createMemo, Errored, Loading, Show } from 'solid-js';

import { MenuItem, MenuLabel, MenuSeparator } from '@/components/ui/Menu';
import type { RequestAllowance } from '@/domain/request';
import { useReportError } from '@/utils/errors';
import { getRequestAccount } from '@/lib/queries';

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

function Allowances() {
  const account = createMemo(() => getRequestAccount());

  return (
    <>
      <AllowanceRow label="Movies" allowance={account().movie} />
      <AllowanceRow label="Series" allowance={account().series} unit=" seasons" />
    </>
  );
}

function AllowancesError(props: { error: unknown; onRetry: () => void }) {
  useReportError('request-account', () => props.error);

  return (
    <>
      <p class="px-4 py-1 text-sm text-neutral-400">Couldn't load requests.</p>
      <MenuItem onClick={() => props.onRetry()}>Try again</MenuItem>
    </>
  );
}

export default function RequestAllowances() {
  return (
    <div>
      <MenuLabel>Requests</MenuLabel>
      <Errored
        fallback={(error, reset) => (
          <AllowancesError
            error={error()}
            onRetry={() => {
              revalidate(getRequestAccount.key);
              reset();
            }}
          />
        )}
      >
        <Loading fallback={<div class="mx-4 my-2 h-12 animate-pulse rounded bg-neutral-800" />}>
          <Allowances />
        </Loading>
      </Errored>
      <MenuSeparator />
    </div>
  );
}
