import type { ParentProps } from 'solid-js';

import Button, { type ButtonStyle } from './Button';

export default function ToggleButton(
  props: ParentProps<{
    pressed: boolean;
    disabled?: boolean;
    label: string;
    pressedLabel: string;
    onToggle: () => void;
    size?: ButtonStyle['size'];
    class?: string;
  }>,
) {
  return (
    <Button
      square
      size={props.size}
      aria-pressed={props.pressed ? 'true' : 'false'}
      disabled={props.disabled}
      aria-label={props.pressed ? props.pressedLabel : props.label}
      class={props.class}
      onClick={() => props.onToggle()}
    >
      {props.children}
    </Button>
  );
}
