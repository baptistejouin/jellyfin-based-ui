import { createSignal } from 'solid-js';

import { blurhashBackground } from '@/utils/blurhash';
import FadeImage from '@/components/ui/FadeImage';
import Modal from '@/components/ui/Modal';

export default function PosterViewer(props: {
  posterUrl: string;
  largeUrl: string | undefined;
  blurhash?: string;
  title: string;
  label?: string;
  class: string;
}) {
  const [open, setOpen] = createSignal(false);

  return (
    <>
      <button
        type="button"
        aria-label={`Enlarge ${props.title} ${props.label ?? 'poster'}`}
        class={[
          'cursor-zoom-in overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10 transition hover:ring-white/40',
          props.class,
        ]}
        style={blurhashBackground(props.blurhash)}
        onClick={() => setOpen(true)}
      >
        <FadeImage
          src={props.posterUrl}
          alt=""
          decoding="async"
          class="aspect-2/3 w-full object-cover transition-opacity duration-300"
        />
      </button>
      <Modal
        open={open()}
        onClose={() => setOpen(false)}
        label={`${props.title} ${props.label ?? 'poster'}`}
      >
        <FadeImage
          src={props.largeUrl ?? props.posterUrl}
          alt={`${props.title} ${props.label ?? 'poster'}`}
          decoding="async"
          class="max-h-[92vh] max-w-[90vw] rounded-xl shadow-2xl transition-opacity duration-300"
        />
      </Modal>
    </>
  );
}
