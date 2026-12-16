import SkipForward from '@lucide/solid/icons/skip-forward';
import { Loading, Show } from 'solid-js';

import Button from '@/components/ui/Button';

const WINDOW_SECONDS = 120;

export default function NextEpisodeButton(props: {
  label?: string;
  time: number;
  duration: number;
  onClick: () => void;
}) {
  const nearEnd = () => props.duration > 0 && props.duration - props.time <= WINDOW_SECONDS;

  return (
    <Loading fallback={null}>
      <Show when={nearEnd() && props.label}>
        {(label) => (
          <div class="pointer-events-none relative z-10 -mb-8 flex justify-end px-4 sm:px-6">
            <Button
              variant="primary"
              size="md"
              class="pointer-events-auto max-w-full"
              aria-label={`Next episode: ${label()}`}
              onClick={() => props.onClick()}
            >
              <SkipForward class="size-5 shrink-0 fill-current" aria-hidden="true" />
              <span class="truncate">{label()}</span>
            </Button>
          </div>
        )}
      </Show>
    </Loading>
  );
}
