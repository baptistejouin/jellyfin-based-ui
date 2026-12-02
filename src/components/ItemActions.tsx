import Check from '@lucide/solid/icons/check';
import Heart from '@lucide/solid/icons/heart';
import Play from '@lucide/solid/icons/play';
import { Show } from 'solid-js';

import type { MediaDetails } from '../domain/media';
import { playLabel } from '../lib/format';
import { useOptimisticToggle } from '../lib/optimistic-toggle';
import * as mutations from '../lib/mutations';
import { playHref } from '../lib/routes';
import { LinkButton } from './ui/Button';
import ToggleButton from './ui/ToggleButton';
import TrailerButton from './TrailerButton';

export default function ItemActions(props: {
  details: Pick<MediaDetails, 'id' | 'runtimeMinutes' | 'userState' | 'trailer'>;
}) {
  const state = () => props.details.userState;
  const play = () => playLabel(props.details.runtimeMinutes, state());

  const played = useOptimisticToggle(
    () => state().played,
    (next) => mutations.setPlayed(props.details.id, next),
  );
  const favorite = useOptimisticToggle(
    () => state().favorite,
    (next) => mutations.setFavorite(props.details.id, next),
  );

  return (
    <div class="flex items-center gap-3">
      <LinkButton
        variant="primary"
        size="lg"
        href={playHref(props.details)}
        aria-label={play().label}
        class="tabular-nums"
      >
        <Play class="size-5 fill-current" aria-hidden="true" />
        {play().text}
      </LinkButton>
      <Show when={props.details.trailer}>{(trailer) => <TrailerButton trailer={trailer()} />}</Show>
      <ToggleButton
        size="lg"
        pressed={played.value()}
        disabled={played.pending()}
        label="Mark as watched"
        pressedLabel="Mark as unwatched"
        onToggle={() => played.toggle()}
      >
        <Check class="size-5" aria-hidden="true" />
      </ToggleButton>
      <ToggleButton
        size="lg"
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
