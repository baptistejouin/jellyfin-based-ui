import type { ParentProps } from 'solid-js';

export const controlClass =
  'grid size-10 shrink-0 place-items-center rounded-lg text-white transition outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white aria-expanded:bg-white/15';

export default function ControlButton(
  props: ParentProps<{ label: string; class?: string; onClick: () => void }>,
) {
  return (
    <button
      type="button"
      class={[controlClass, props.class]}
      aria-label={props.label}
      onClick={() => props.onClick()}
    >
      {props.children}
    </button>
  );
}
