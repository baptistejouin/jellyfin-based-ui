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
  const remaining = () => props.duration - props.time;
  const nearEnd = () => props.duration > 0 && remaining() <= WINDOW_SECONDS;
  const progress = () => Math.min(Math.max(1 - remaining() / WINDOW_SECONDS, 0), 1);

  return (
    <Loading fallback={null}>
      <Show when={nearEnd() && props.label}>
        {(label) => (
          <div class="pointer-events-none relative z-10 -mb-8 flex justify-end px-4 sm:px-6">
            <Button
              variant="primary"
              size="md"
              class="pointer-events-auto relative max-w-full overflow-hidden"
              aria-label={`Next episode: ${label()}`}
              onClick={() => props.onClick()}
            >
              <span
                class="absolute inset-0 origin-left bg-neutral-950/20 transition-transform duration-300 ease-linear"
                style={{ transform: `scaleX(${progress()})` }}
                aria-hidden="true"
              />
              <SkipForward class="relative size-5 shrink-0 fill-current" aria-hidden="true" />
              <span class="relative max-w-64 truncate">{label()}</span>
            </Button>
          </div>
        )}
      </Show>
    </Loading>
  );
}
