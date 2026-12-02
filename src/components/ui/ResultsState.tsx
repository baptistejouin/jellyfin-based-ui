import { isPending, Loading, Show, type ParentProps } from 'solid-js';

export default function ResultsState(props: ParentProps<{ items: unknown[]; empty: string }>) {
  return (
    <Loading fallback={<div class="skeleton h-96" />}>
      <Show
        when={props.items.length > 0}
        fallback={<p class="text-sm text-neutral-500">{props.empty}</p>}
      >
        <div class={['transition-opacity', { 'opacity-50': isPending(() => props.items) }]}>
          {props.children}
        </div>
      </Show>
    </Loading>
  );
}
