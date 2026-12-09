import Clapperboard from '@lucide/solid/icons/clapperboard';
import { createSignal, Show } from 'solid-js';

import type { Trailer } from '@/domain/media';
import Button, { LinkButton } from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

export default function TrailerButton(props: { trailer: Trailer }) {
  const [open, setOpen] = createSignal(false);

  return (
    <Show
      when={props.trailer.embedUrl}
      fallback={
        <LinkButton
          square
          size="lg"
          href={props.trailer.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Watch trailer"
          title="Watch trailer"
        >
          <Clapperboard class="size-5" aria-hidden="true" />
        </LinkButton>
      }
    >
      {(embedUrl) => (
        <>
          <Button
            square
            size="lg"
            aria-label="Watch trailer"
            title="Watch trailer"
            onClick={() => setOpen(true)}
          >
            <Clapperboard class="size-5" aria-hidden="true" />
          </Button>
          <Modal
            open={open()}
            onClose={() => setOpen(false)}
            label={props.trailer.title}
            class="w-[min(90vw,calc(88vh*16/9))]"
          >
            <div class="aspect-video overflow-hidden rounded-xl bg-black shadow-2xl">
              <iframe
                src={embedUrl()}
                title={props.trailer.title}
                class="size-full"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowfullscreen
              />
            </div>
          </Modal>
        </>
      )}
    </Show>
  );
}
