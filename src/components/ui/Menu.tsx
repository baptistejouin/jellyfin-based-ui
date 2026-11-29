import type { JSX } from '@solidjs/web';
import { createSignal, omit, onSettled, Show, type ParentProps } from 'solid-js';

export const menuItemClass =
  'block w-full px-4 py-2 text-left text-sm text-neutral-300 transition hover:bg-neutral-800 hover:text-white disabled:opacity-50';

export function MenuItem(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const rest = omit(props, 'class');
  return <button type="button" role="menuitem" {...rest} class={[menuItemClass, props.class]} />;
}

export function MenuSeparator() {
  return <div class="my-1 border-t border-neutral-800" />;
}

export default function Menu(
  props: ParentProps<{ label: string; trigger: JSX.Element; triggerClass?: string }>,
) {
  const [open, setOpen] = createSignal(false);
  let root: HTMLDivElement | undefined;

  onSettled(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (root && !root.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  });

  return (
    <div class="relative shrink-0" ref={root}>
      <button
        type="button"
        class={props.triggerClass}
        aria-haspopup="menu"
        aria-expanded={open() ? 'true' : 'false'}
        aria-label={props.label}
        onClick={() => setOpen((value) => !value)}
      >
        {props.trigger}
      </button>
      <Show when={open()}>
        <div
          role="menu"
          class="absolute right-0 mt-2 w-56 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 py-1 shadow-xl"
        >
          {props.children}
        </div>
      </Show>
    </div>
  );
}
