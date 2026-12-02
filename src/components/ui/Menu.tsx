import Check from '@lucide/solid/icons/check';
import type { JSX } from '@solidjs/web';
import { createSignal, omit, onSettled, Show, type ParentProps } from 'solid-js';

export const menuItemClass =
  'block w-full px-4 py-2 text-left text-sm text-neutral-300 transition hover:bg-neutral-800 hover:text-white disabled:opacity-50';

export function MenuItem(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const rest = omit(props, 'class');
  return <button type="button" role="menuitem" {...rest} class={[menuItemClass, props.class]} />;
}

export function MenuRadioItem(props: ParentProps<{ checked: boolean; onSelect: () => void }>) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={props.checked ? 'true' : 'false'}
      class={[menuItemClass, 'flex items-center gap-3', { 'text-white': props.checked }]}
      onClick={() => props.onSelect()}
    >
      <Check
        class={props.checked ? 'size-4 shrink-0' : 'invisible size-4 shrink-0'}
        aria-hidden="true"
      />
      <span class="min-w-0 truncate">{props.children}</span>
    </button>
  );
}

export function MenuLabel(props: ParentProps) {
  return (
    <p class="px-4 pt-2 pb-1 text-xs font-semibold tracking-wide text-neutral-500 uppercase">
      {props.children}
    </p>
  );
}

export function MenuSeparator() {
  return <div class="my-1 border-t border-neutral-800" />;
}

export default function Menu(
  props: ParentProps<{
    label: string;
    trigger: JSX.Element;
    triggerClass?: string;
    panelClass?: string;
    placement?: 'up' | 'down';
    closeOnSelect?: boolean;
    onOpenChange?: (open: boolean) => void;
  }>,
) {
  const [open, setOpen] = createSignal(false);
  let root: HTMLDivElement | undefined;

  const update = (next: boolean) => {
    setOpen(next);
    props.onOpenChange?.(next);
  };

  onSettled(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (open() && root && !root.contains(event.target as Node)) update(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !open()) return;
      event.stopPropagation();
      update(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      if (open()) props.onOpenChange?.(false);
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
        onClick={() => update(!open())}
      >
        {props.trigger}
      </button>
      <Show when={open()}>
        <div
          role="menu"
          aria-label={props.label}
          class={[
            'absolute right-0 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 py-1 shadow-xl',
            props.placement === 'up' ? 'bottom-full mb-2' : 'mt-2',
            props.panelClass ?? 'w-56',
          ]}
          onClick={(event) => {
            if (props.closeOnSelect && (event.target as Element).closest('[role^="menuitem"]')) {
              update(false);
            }
          }}
        >
          {props.children}
        </div>
      </Show>
    </div>
  );
}
