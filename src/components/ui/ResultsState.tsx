import type { JSX } from '@solidjs/web';
import { isPending, Loading, Show, type ParentProps } from 'solid-js';

import EmptyState from './EmptyState';

export default function ResultsState(
  props: ParentProps<{ items: unknown[]; empty: string; fallback?: JSX.Element }>,
) {
  return (
    <Loading fallback={props.fallback ?? <div class="skeleton h-96" />}>
      <Show when={props.items.length > 0} fallback={<EmptyState text={props.empty} />}>
        <div class={['transition-opacity', { 'opacity-50': isPending(() => props.items) }]}>
          {props.children}
        </div>
      </Show>
    </Loading>
  );
}
