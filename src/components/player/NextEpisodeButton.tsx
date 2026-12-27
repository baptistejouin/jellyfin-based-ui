import SkipForward from '@lucide/solid/icons/skip-forward';

import Button from '@/components/ui/Button';
import { NEXT_EPISODE_COUNTDOWN_MS } from './constants';

export default function NextEpisodeButton(props: {
  label: string;
  running: boolean;
  onNext: () => void;
}) {
  return (
    <div class="pointer-events-none relative z-10 -mb-8 flex justify-end px-4 sm:px-6">
      <Button
        variant="primary"
        size="md"
        class="pointer-events-auto relative max-w-full overflow-hidden"
        aria-label={`Next episode: ${props.label}`}
        onClick={() => props.onNext()}
      >
        <span
          class="animate-countdown absolute inset-0 origin-left bg-neutral-950/20"
          style={{
            'animation-duration': `${NEXT_EPISODE_COUNTDOWN_MS}ms`,
            'animation-play-state': props.running ? 'running' : 'paused',
          }}
          onAnimationEnd={() => props.onNext()}
          aria-hidden="true"
        />
        <SkipForward class="relative size-5 shrink-0 fill-current" aria-hidden="true" />
        <span class="relative max-w-64 truncate">{props.label}</span>
      </Button>
    </div>
  );
}
