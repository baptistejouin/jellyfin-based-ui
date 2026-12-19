import Maximize from '@lucide/solid/icons/maximize';
import Minimize from '@lucide/solid/icons/minimize';
import Pause from '@lucide/solid/icons/pause';
import Play from '@lucide/solid/icons/play';
import RotateCcw from '@lucide/solid/icons/rotate-ccw';
import RotateCw from '@lucide/solid/icons/rotate-cw';
import { Show } from 'solid-js';

import type { PlaybackSource } from '@/domain/playback';
import ControlButton from './ControlButton';
import EndsAt from './EndsAt';
import PlayerMenus from './PlayerMenus';
import Timeline from './Timeline';
import type { SubtitleStyle } from './use-subtitle-style';
import VolumeControl from './VolumeControl';

export default function PlayerControls(props: {
  time: number;
  duration: number;
  buffered: number;
  paused: boolean;
  volume: number;
  muted: boolean;
  fullscreen: boolean;
  skipSeconds: number;
  source: PlaybackSource;
  subtitle: number;
  subtitleLoading: boolean;
  subtitleStyle: SubtitleStyle;
  onScrub: () => void;
  onSeek: (seconds: number) => void;
  onTogglePlay: () => void;
  onSkip: (delta: number) => void;
  onToggleMute: () => void;
  onVolume: (value: number) => void;
  onAudio: (index: number) => void;
  onSubtitle: (index: number) => void;
  onSubtitleStyle: (change: Partial<SubtitleStyle>) => void;
  onQuality: (bitrate: number | undefined) => void;
  onMenuOpenChange: (open: boolean) => void;
  onToggleFullscreen: () => void;
}) {
  return (
    <div class="safe-px pointer-events-auto bg-linear-to-t from-black/80 to-transparent pt-12 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <Timeline
        time={props.time}
        duration={props.duration}
        buffered={props.buffered}
        onScrub={() => props.onScrub()}
        onSeek={(seconds) => props.onSeek(seconds)}
      />

      <div class="mt-2 flex items-center gap-1 sm:gap-2">
        <ControlButton label={props.paused ? 'Play' : 'Pause'} onClick={() => props.onTogglePlay()}>
          <Show
            when={props.paused}
            fallback={<Pause class="size-6 fill-current" aria-hidden="true" />}
          >
            <Play class="size-6 fill-current" aria-hidden="true" />
          </Show>
        </ControlButton>
        <ControlButton
          class="max-sm:hidden"
          label={`Back ${props.skipSeconds} seconds`}
          onClick={() => props.onSkip(-props.skipSeconds)}
        >
          <RotateCcw class="size-5" aria-hidden="true" />
        </ControlButton>
        <ControlButton
          class="max-sm:hidden"
          label={`Forward ${props.skipSeconds} seconds`}
          onClick={() => props.onSkip(props.skipSeconds)}
        >
          <RotateCw class="size-5" aria-hidden="true" />
        </ControlButton>
        <VolumeControl
          volume={props.volume}
          muted={props.muted}
          onToggleMute={() => props.onToggleMute()}
          onChange={(value) => props.onVolume(value)}
        />
        <div class="ml-auto flex items-center gap-1 sm:gap-2">
          <Show when={props.duration > 0}>
            <EndsAt time={props.time} duration={props.duration} />
          </Show>
          <PlayerMenus
            source={props.source}
            subtitle={props.subtitle}
            subtitleLoading={props.subtitleLoading}
            subtitleStyle={props.subtitleStyle}
            onAudio={(index) => props.onAudio(index)}
            onSubtitle={(index) => props.onSubtitle(index)}
            onSubtitleStyle={(change) => props.onSubtitleStyle(change)}
            onQuality={(bitrate) => props.onQuality(bitrate)}
            onOpenChange={(open) => props.onMenuOpenChange(open)}
          />
        </div>
        <ControlButton
          label={props.fullscreen ? 'Exit full screen' : 'Full screen'}
          onClick={() => props.onToggleFullscreen()}
        >
          <Show when={props.fullscreen} fallback={<Maximize class="size-5" aria-hidden="true" />}>
            <Minimize class="size-5" aria-hidden="true" />
          </Show>
        </ControlButton>
      </div>
    </div>
  );
}
