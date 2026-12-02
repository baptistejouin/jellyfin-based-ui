import Maximize from '@lucide/solid/icons/maximize';
import Minimize from '@lucide/solid/icons/minimize';
import Pause from '@lucide/solid/icons/pause';
import Play from '@lucide/solid/icons/play';
import RotateCcw from '@lucide/solid/icons/rotate-ccw';
import RotateCw from '@lucide/solid/icons/rotate-cw';
import { Title } from '@solidjs/meta';
import { createSignal, For, Show } from 'solid-js';

import {
  SUBTITLES_OFF,
  type PlaybackItem,
  type PlaybackOptions,
  type PlaybackSource,
} from '../../domain/playback';
import ControlButton from './ControlButton';
import PlayerMenus from './PlayerMenus';
import PlayerMessage from './PlayerMessage';
import PlayerSpinner from './PlayerSpinner';
import PlayerTopBar from './PlayerTopBar';
import Timeline from './Timeline';
import { useFullscreen } from './use-fullscreen';
import { useIdle } from './use-idle';
import { useMediaState } from './use-media-state';
import { usePlaybackSession, useSubtitleTracks } from './use-playback-session';
import { usePlayerShortcuts } from './use-player-shortcuts';
import VolumeControl from './VolumeControl';

const SKIP_SECONDS = 10;
const IDLE_MS = 3000;

export default function VideoPlayer(props: {
  item: PlaybackItem;
  source: PlaybackSource;
  startSeconds: number;
  switching: boolean;
  onChangeOptions: (options: PlaybackOptions) => void;
  onExit: () => void;
}) {
  let video!: HTMLVideoElement;
  let container!: HTMLDivElement;
  let lastPointer = 'mouse';

  const media = useMediaState(
    () => video,
    () => props.startSeconds,
  );
  const { idle, setIdle, wake } = useIdle(IDLE_MS);
  const { fullscreen, toggle: toggleFullscreen } = useFullscreen(
    () => container,
    () => video,
  );
  const [menuOpen, setMenuOpen] = createSignal(false);
  const [subtitle, setSubtitle] = createSignal(() => props.source.subtitleStreamIndex);
  const error = usePlaybackSession(() => video, {
    source: () => props.source,
    startSeconds: () => props.startSeconds,
    subtitle,
    onEnded: () => props.onExit(),
  });
  useSubtitleTracks(
    () => video,
    subtitle,
    () => props.source.subtitleTracks,
  );

  const duration = () => media.duration() || props.item.durationSeconds || 0;
  const controlsVisible = () => media.paused() || !idle() || menuOpen() || error() !== undefined;
  const pageTitle = () =>
    [props.item.subtitle, props.item.title, 'Jellyfin'].filter(Boolean).join(' · ');

  const reload = (change: PlaybackOptions) => {
    props.onChangeOptions({
      audioStreamIndex: props.source.audioStreamIndex,
      subtitleStreamIndex: subtitle(),
      maxBitrate: props.source.maxBitrate,
      ...change,
      startSeconds: video.currentTime,
    });
  };

  const selectAudio = (index: number) => {
    if (index !== props.source.audioStreamIndex) reload({ audioStreamIndex: index });
  };

  const selectSubtitle = (index: number) => {
    if (index === subtitle()) return;
    const track = props.source.subtitleTracks.find((candidate) => candidate.index === index);
    const local = index === SUBTITLES_OFF || track?.url !== undefined;
    if (local && props.source.burnedSubtitleIndex === undefined) setSubtitle(index);
    else reload({ subtitleStreamIndex: index });
  };

  const selectQuality = (bitrate: number | undefined) => {
    if (bitrate !== props.source.maxBitrate) reload({ maxBitrate: bitrate });
  };

  const togglePlay = () => {
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  };

  const seekTo = (seconds: number) => {
    video.currentTime = seconds;
    media.setTime(seconds);
  };

  const seekBy = (delta: number) => {
    video.currentTime = Math.min(Math.max(0, video.currentTime + delta), duration() || Infinity);
    wake();
  };

  const toggleMute = () => {
    video.muted = !video.muted;
  };

  const setVolume = (value: number) => {
    video.volume = value;
    video.muted = value === 0;
  };

  const onSurfaceClick = () => {
    if (lastPointer !== 'touch') return togglePlay();
    if (idle() && !media.paused()) wake();
    else setIdle(!idle());
  };

  usePlayerShortcuts({
    togglePlay,
    skipBack: () => seekBy(-SKIP_SECONDS),
    skipForward: () => seekBy(SKIP_SECONDS),
    toggleFullscreen,
    toggleMute,
    exit: () => props.onExit(),
    onHandled: wake,
  });

  return (
    <div
      ref={container}
      class={[
        'fixed inset-0 bg-black text-white select-none',
        { 'cursor-none': !controlsVisible() },
      ]}
      onPointerMove={(event) => {
        if (event.pointerType === 'mouse') wake();
      }}
      onPointerDown={(event) => {
        lastPointer = event.pointerType;
      }}
    >
      <Title>{pageTitle()}</Title>

      <video
        ref={video}
        class="absolute inset-0 size-full object-contain"
        poster={props.item.backdropUrl}
        autoplay
        playsinline
        onPlaying={wake}
      >
        <For each={props.source.subtitleTracks.filter((track) => track.url)}>
          {(track) => (
            <track
              id={`subtitle-${track.index}`}
              kind="subtitles"
              src={track.url}
              label={track.label}
              srclang={track.language}
            />
          )}
        </For>
      </video>

      <div
        class="absolute inset-0"
        onClick={onSurfaceClick}
        onDblClick={() => {
          if (lastPointer !== 'touch') toggleFullscreen();
        }}
      />

      <Show when={(media.waiting() || props.switching) && !error()}>
        <PlayerSpinner />
      </Show>

      <Show when={error()}>
        {(message) => <PlayerMessage message={message()} onExit={props.onExit} />}
      </Show>

      <div
        class={[
          'pointer-events-none absolute inset-0 flex flex-col justify-between transition-opacity duration-300',
          controlsVisible() ? 'opacity-100' : 'opacity-0',
        ]}
      >
        <PlayerTopBar
          title={props.item.title}
          subtitle={props.item.subtitle}
          onBack={() => props.onExit()}
        />

        <Show when={!error()}>
          <div class="pointer-events-auto bg-linear-to-t from-black/80 to-transparent px-4 pt-12 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            <Timeline
              time={media.time()}
              duration={duration()}
              buffered={media.buffered()}
              onScrub={wake}
              onSeek={seekTo}
            />

            <div class="mt-2 flex items-center gap-1 sm:gap-2">
              <ControlButton label={media.paused() ? 'Play' : 'Pause'} onClick={togglePlay}>
                <Show
                  when={media.paused()}
                  fallback={<Pause class="size-6 fill-current" aria-hidden="true" />}
                >
                  <Play class="size-6 fill-current" aria-hidden="true" />
                </Show>
              </ControlButton>
              <ControlButton
                class="max-sm:hidden"
                label={`Back ${SKIP_SECONDS} seconds`}
                onClick={() => seekBy(-SKIP_SECONDS)}
              >
                <RotateCcw class="size-5" aria-hidden="true" />
              </ControlButton>
              <ControlButton
                class="max-sm:hidden"
                label={`Forward ${SKIP_SECONDS} seconds`}
                onClick={() => seekBy(SKIP_SECONDS)}
              >
                <RotateCw class="size-5" aria-hidden="true" />
              </ControlButton>
              <VolumeControl
                volume={media.volume()}
                muted={media.muted()}
                onToggleMute={toggleMute}
                onChange={setVolume}
              />
              <div class="ml-auto flex items-center gap-1 sm:gap-2">
                <PlayerMenus
                  source={props.source}
                  subtitle={subtitle()}
                  onAudio={selectAudio}
                  onSubtitle={selectSubtitle}
                  onQuality={selectQuality}
                  onOpenChange={setMenuOpen}
                />
              </div>
              <ControlButton
                label={fullscreen() ? 'Exit full screen' : 'Full screen'}
                onClick={toggleFullscreen}
              >
                <Show when={fullscreen()} fallback={<Maximize class="size-5" aria-hidden="true" />}>
                  <Minimize class="size-5" aria-hidden="true" />
                </Show>
              </ControlButton>
            </div>
          </div>
        </Show>
      </div>
    </div>
  );
}
