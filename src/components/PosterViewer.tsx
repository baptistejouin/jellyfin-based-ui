import { createSignal, Show } from 'solid-js';

import Modal from './Modal';

export default function PosterViewer(props: {
  posterUrl: string;
  largeUrl: string | undefined;
  title: string;
}) {
  const [open, setOpen] = createSignal(false);

  return (
    <>
      <button
        type="button"
        aria-label={`Enlarge ${props.title} poster`}
        class="-mt-24 w-32 cursor-zoom-in overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10 transition hover:ring-white/40 sm:mt-0 sm:w-full"
        onClick={() => setOpen(true)}
      >
        <img src={props.posterUrl} alt="" class="aspect-[2/3] w-full object-cover" />
      </button>
      <Modal open={open()} onClose={() => setOpen(false)} label={`${props.title} poster`}>
        <Show when={open()}>
          <img
            src={props.largeUrl ?? props.posterUrl}
            alt={`${props.title} poster`}
            class="max-h-[92vh] max-w-[90vw] rounded-xl shadow-2xl"
          />
        </Show>
      </Modal>
    </>
  );
}
