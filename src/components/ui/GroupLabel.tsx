import type { ParentProps } from 'solid-js';

export default function GroupLabel(props: ParentProps<{ class?: string }>) {
  return (
    <h2 class={['text-xs font-semibold tracking-widest text-neutral-500 uppercase', props.class]}>
      {props.children}
    </h2>
  );
}
