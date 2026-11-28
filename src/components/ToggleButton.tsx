import type { ParentProps } from 'solid-js';

export const roundButtonClass =
  'grid place-items-center rounded-full ring-1 ring-white/20 backdrop-blur transition hover:ring-white/50';

export default function ToggleButton(
  props: ParentProps<{
    pressed: boolean;
    disabled?: boolean;
    label: string;
    pressedLabel: string;
    onToggle: () => void;
    class?: string;
  }>,
) {
  return (
    <button
      type="button"
      aria-pressed={props.pressed ? 'true' : 'false'}
      disabled={props.disabled}
      aria-label={props.pressed ? props.pressedLabel : props.label}
      class={[
        roundButtonClass,
        'aria-pressed:bg-white aria-pressed:text-neutral-950 aria-pressed:ring-white',
        props.class,
      ]}
      onClick={() => props.onToggle()}
    >
      {props.children}
    </button>
  );
}
