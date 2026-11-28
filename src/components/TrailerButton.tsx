import Clapperboard from '@lucide/solid/icons/clapperboard';
import { createSignal, Show } from 'solid-js';

import type { Trailer } from '../domain/media';
import Modal from './Modal';
import { roundButtonClass } from './ToggleButton';

const buttonClass = [roundButtonClass, 'size-11'];

export default function TrailerButton(props: { trailer: Trailer }) {
  const [open, setOpen] = createSignal(false);

  return (
    <Show
      when={props.trailer.embedUrl}
      fallback={
        <a
          href={props.trailer.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Watch trailer"
          title="Watch trailer"
          class={buttonClass}
        >
          <Clapperboard class="size-5" aria-hidden="true" />
        </a>
      }
    >
      {(embedUrl) => (
        <>
          <button
            type="button"
            aria-label="Watch trailer"
            title="Watch trailer"
            class={buttonClass}
            onClick={() => setOpen(true)}
          >
            <Clapperboard class="size-5" aria-hidden="true" />
          </button>
          <Modal
            open={open()}
            onClose={() => setOpen(false)}
            label={props.trailer.title}
            class="w-[min(90vw,calc(88vh*16/9))]"
          >
            <div class="aspect-video overflow-hidden rounded-xl bg-black shadow-2xl">
              <Show when={open()}>
                <iframe
                  src={embedUrl()}
                  title={props.trailer.title}
                  class="size-full"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowfullscreen
                />
              </Show>
            </div>
          </Modal>
        </>
      )}
    </Show>
  );
}
