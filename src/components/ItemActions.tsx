import Check from '@lucide/solid/icons/check';
import Heart from '@lucide/solid/icons/heart';
import Play from '@lucide/solid/icons/play';
import { Show } from 'solid-js';

import type { MediaDetails } from '../domain/media';
import { formatDuration } from '../lib/format';
import { useOptimisticToggle } from '../lib/optimistic-toggle';
import * as jellyfin from '../services/jellyfin';
import ToggleButton from './ToggleButton';
import TrailerButton from './TrailerButton';

export default function ItemActions(props: { details: MediaDetails }) {
  const state = () => props.details.userState;
  const resuming = () => state().progress > 0 && !state().played;
  const playLabel = () => {
    const total = props.details.runtimeMinutes;
    if (!total) return resuming() ? 'Resume' : 'Play';
    if (!resuming()) return formatDuration(total)!;
    return `${formatDuration(Math.max(1, total * (1 - state().progress)))} left`;
  };

  const played = useOptimisticToggle(
    () => state().played,
    (next) => jellyfin.setPlayed(props.details.id, next),
  );
  const favorite = useOptimisticToggle(
    () => state().favorite,
    (next) => jellyfin.setFavorite(props.details.id, next),
  );

  return (
    <div class="flex items-center gap-3">
      <button
        type="button"
        disabled
        title="Playback is coming soon"
        aria-label={
          props.details.runtimeMinutes
            ? `${resuming() ? 'Resume' : 'Play'}, ${playLabel()}`
            : undefined
        }
        class="flex h-11 items-center gap-2 rounded-full bg-white px-6 font-semibold text-neutral-950 tabular-nums disabled:opacity-60"
      >
        <Play class="size-5 fill-current" aria-hidden="true" />
        {playLabel()}
      </button>
      <Show when={props.details.trailer}>{(trailer) => <TrailerButton trailer={trailer()} />}</Show>
      <ToggleButton
        class="size-11"
        pressed={played.value()}
        disabled={played.pending()}
        label="Mark as watched"
        pressedLabel="Mark as unwatched"
        onToggle={() => played.toggle()}
      >
        <Check class="size-5" aria-hidden="true" />
      </ToggleButton>
      <ToggleButton
        class="size-11"
        pressed={favorite.value()}
        disabled={favorite.pending()}
        label="Add to favorites"
        pressedLabel="Remove from favorites"
        onToggle={() => favorite.toggle()}
      >
        <Heart class={favorite.value() ? 'size-5 fill-current' : 'size-5'} aria-hidden="true" />
      </ToggleButton>
    </div>
  );
}
