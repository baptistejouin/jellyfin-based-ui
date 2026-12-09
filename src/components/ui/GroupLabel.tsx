import type { ParentProps } from 'solid-js';

export default function GroupLabel(props: ParentProps<{ id?: string; class?: string }>) {
  return (
    <h2
      id={props.id}
      class={['text-xs font-semibold tracking-widest text-neutral-500 uppercase', props.class]}
    >
      {props.children}
    </h2>
  );
}
