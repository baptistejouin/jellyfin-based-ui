import X from '@lucide/solid/icons/x';
import { createEffect, Show, type ParentProps } from 'solid-js';

import Button from './Button';

export default function Modal(
  props: ParentProps<{
    open: boolean;
    onClose: () => void;
    label: string;
    class?: string;
  }>,
) {
  let dialog: HTMLDialogElement | undefined;

  createEffect(
    () => props.open,
    (open) => {
      if (open && !dialog?.open) dialog?.showModal();
      if (!open && dialog?.open) dialog.close();
    },
  );

  return (
    <dialog
      ref={dialog}
      aria-label={props.label}
      class={[
        'm-auto overflow-visible bg-transparent text-neutral-100 backdrop:bg-black/90',
        props.class,
      ]}
      onClose={() => props.onClose()}
      onClick={(event) => event.target === dialog && dialog?.close()}
    >
      <Button
        square
        aria-label="Close"
        class="fixed top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-10"
        onClick={() => dialog?.close()}
      >
        <X class="size-5" aria-hidden="true" />
      </Button>
      <Show when={props.open}>{props.children}</Show>
    </dialog>
  );
}
