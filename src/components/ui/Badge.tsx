import type { ParentProps } from 'solid-js';

export const badgeClass =
  'inline-flex items-center gap-1 rounded-md bg-neutral-800/50 px-1 py-0.5 text-xs font-semibold text-white backdrop-blur-xs';

export default function Badge(props: ParentProps<{ class?: string }>) {
  return <span class={[badgeClass, props.class]}>{props.children}</span>;
}
