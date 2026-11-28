import X from '@lucide/solid/icons/x';
import { createEffect, type ParentProps } from 'solid-js';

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
        'm-auto overflow-visible bg-transparent backdrop:bg-black/85 backdrop:backdrop-blur-sm',
        props.class,
      ]}
      onClose={() => props.onClose()}
      onClick={(event) => event.target === dialog && dialog?.close()}
    >
      <button
        type="button"
        aria-label="Close"
        class="fixed top-4 right-4 z-10 grid size-10 place-items-center rounded-full bg-neutral-950/60 text-white ring-1 ring-white/20 backdrop-blur transition outline-none hover:ring-white/60 focus-visible:ring-2 focus-visible:ring-white"
        onClick={() => dialog?.close()}
      >
        <X class="size-5" aria-hidden="true" />
      </button>
      {props.children}
    </dialog>
  );
}
