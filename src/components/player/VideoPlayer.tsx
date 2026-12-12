import { Title } from '@solidjs/meta';
import { createSignal, For, Show } from 'solid-js';

import type { PlaybackItem, PlaybackOptions, PlaybackSource } from '@/domain/playback';
import PlayerControls from './PlayerControls';
import PlayerMessage from './PlayerMessage';
import PlayerSpinner from './PlayerSpinner';
import PlayerTopBar from './PlayerTopBar';
import { useFullscreen } from './use-fullscreen';
import { useIdle } from './use-idle';
import { useMediaState } from './use-media-state';
import { usePlaybackSession, useSubtitleTracks } from './use-playback-session';
import { usePlayerShortcuts } from './use-player-shortcuts';
import { useStreamOptions } from './use-stream-options';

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
  const stream = useStreamOptions(
    () => video,
    () => props.source,
    (options) => props.onChangeOptions(options),
  );
  const error = usePlaybackSession(() => video, {
    source: () => props.source,
    startSeconds: () => props.startSeconds,
    subtitle: stream.subtitle,
    onEnded: () => props.onExit(),
  });
  useSubtitleTracks(
    () => video,
    stream.subtitle,
    () => props.source.subtitleTracks,
  );

  const duration = () => media.duration() || props.item.durationSeconds || 0;
  const controlsVisible = () => media.paused() || !idle() || menuOpen() || error() !== undefined;
  const pageTitle = () =>
    [props.item.subtitle, props.item.title, 'Jellyfin'].filter(Boolean).join(' · ');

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
          <PlayerControls
            time={media.time()}
            duration={duration()}
            buffered={media.buffered()}
            paused={media.paused()}
            volume={media.volume()}
            muted={media.muted()}
            fullscreen={fullscreen()}
            skipSeconds={SKIP_SECONDS}
            source={props.source}
            subtitle={stream.subtitle()}
            onScrub={wake}
            onSeek={seekTo}
            onTogglePlay={togglePlay}
            onSkip={seekBy}
            onToggleMute={toggleMute}
            onVolume={setVolume}
            onAudio={stream.selectAudio}
            onSubtitle={stream.selectSubtitle}
            onQuality={stream.selectQuality}
            onMenuOpenChange={setMenuOpen}
            onToggleFullscreen={toggleFullscreen}
          />
        </Show>
      </div>
    </div>
  );
}
