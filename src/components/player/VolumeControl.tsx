import Volume2 from '@lucide/solid/icons/volume-2';
import VolumeX from '@lucide/solid/icons/volume-x';
import { Show } from 'solid-js';

import ControlButton from './ControlButton';

export default function VolumeControl(props: {
  volume: number;
  muted: boolean;
  onToggleMute: () => void;
  onChange: (volume: number) => void;
}) {
  return (
    <div class="group/volume flex items-center max-sm:hidden">
      <ControlButton label={props.muted ? 'Unmute' : 'Mute'} onClick={props.onToggleMute}>
        <Show
          when={props.muted || props.volume === 0}
          fallback={<Volume2 class="size-5" aria-hidden="true" />}
        >
          <VolumeX class="size-5" aria-hidden="true" />
        </Show>
      </ControlButton>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={props.muted ? 0 : props.volume}
        aria-label="Volume"
        class="w-0 accent-white opacity-0 transition-all group-hover/volume:w-24 group-hover/volume:opacity-100 focus-visible:w-24 focus-visible:opacity-100 pointer-coarse:hidden"
        onInput={(event) => props.onChange(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}
