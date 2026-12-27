import { Title } from '@solidjs/meta';
import { createMemo, createSignal, For, Show } from 'solid-js';

import type { PlaybackItem, PlaybackOptions, PlaybackSource } from '@/domain/playback';
import { SKIP_SECONDS, IDLE_MS } from './constants';
import { isInCredits } from './next-episode';
import NextEpisodeButton from './NextEpisodeButton';
import PlayerControls from './PlayerControls';
import PlayerMessage from './PlayerMessage';
import PlayerSpinner from './PlayerSpinner';
import PlayerTopBar from './PlayerTopBar';
import SubtitleOverlay from './SubtitleOverlay';
import { useFullscreen } from './use-fullscreen';
import { useIdle } from './use-idle';
import { usePlayback } from './use-playback';
import { usePlayerShortcuts } from './use-player-shortcuts';
import { useStreamOptions } from './use-stream-options';
import { useSubtitleCues } from './use-subtitle-cues';
import { useSubtitleSources } from './use-subtitle-sources';
import { useSubtitleStyle } from './use-subtitle-style';

export default function VideoPlayer(props: {
  item: PlaybackItem;
  source: PlaybackSource;
  startSeconds: number;
  switching: boolean;
  nextEpisode?: PlaybackItem;
  onChangeOptions: (options: PlaybackOptions) => void;
  onExit: () => void;
  onNext: (id: string) => void;
}) {
  let video!: HTMLVideoElement;
  let container!: HTMLDivElement;
  let lastPointer = 'mouse';

  const media = usePlayback(() => video, {
    source: () => props.source,
    startSeconds: () => props.startSeconds,
    subtitle: () => stream.subtitle(),
    itemDuration: () => props.item.durationSeconds,
    onEnded: () => (props.nextEpisode ? playNext() : exit()),
  });
  const { idle, setIdle, wake } = useIdle(IDLE_MS);
  const { fullscreen, toggle: toggleFullscreen } = useFullscreen(
    () => container,
    () => video,
  );
  const [menuOpen, setMenuOpen] = createSignal(false);
  const stream = useStreamOptions(
    media.capture,
    () => props.source,
    (options) => props.onChangeOptions(options),
  );
  const error = media.error;
  const subtitles = useSubtitleSources(() => props.source.subtitleTracks, stream.subtitle);
  const cues = useSubtitleCues(() => video, stream.subtitle, subtitles.sources);
  const subtitleStyle = useSubtitleStyle();

  let leaving = false;
  const exit = () => {
    if (leaving) return;
    leaving = true;
    void media.finish().then(() => props.onExit());
  };
  const playNext = () => {
    const next = props.nextEpisode;
    if (leaving || !next) return;
    leaving = true;
    void media.finish().then(() => props.onNext(next.id));
  };

  const nextEpisodeOffered = createMemo(
    () => isInCredits(media.time(), media.duration()) && Boolean(props.nextEpisode),
  );
  const controlsVisible = () =>
    media.paused() || !idle() || menuOpen() || Boolean(error()) || nextEpisodeOffered();
  const pageTitle = () =>
    [props.item.subtitle, props.item.title, 'Jellyfin'].filter(Boolean).join(' · ');

  const seekBy = (delta: number) => {
    media.skip(delta);
    wake();
  };

  const onSurfaceClick = () => {
    if (lastPointer !== 'touch') return media.toggle();
    if (idle() && !media.paused()) wake();
    else setIdle(!idle());
  };

  usePlayerShortcuts({
    togglePlay: media.toggle,
    skipBack: () => seekBy(-SKIP_SECONDS),
    skipForward: () => seekBy(SKIP_SECONDS),
    toggleFullscreen,
    toggleMute: media.toggleMute,
    exit,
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
        playsinline
        onPlaying={wake}
      >
        <For each={subtitles.sources()} keyed={(track) => track.src}>
          {(track) => (
            <track
              id={`subtitle-${track().index}`}
              kind="subtitles"
              src={track().src}
              label={track().label}
              srclang={track().language}
            />
          )}
        </For>
      </video>

      <SubtitleOverlay cues={cues()} style={subtitleStyle.style()} />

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

      <Show when={error()}>{(message) => <PlayerMessage message={message()} onExit={exit} />}</Show>

      <div
        class={[
          'pointer-events-none absolute inset-0 flex flex-col justify-between transition-opacity duration-300',
          controlsVisible() ? 'opacity-100' : 'opacity-0',
        ]}
      >
        <PlayerTopBar title={props.item.title} subtitle={props.item.subtitle} onBack={exit} />

        <Show when={!error()}>
          <div>
            <Show when={nextEpisodeOffered() && props.nextEpisode}>
              {(next) => (
                <NextEpisodeButton
                  label={next().subtitle ?? next().title}
                  running={!media.paused() && !media.waiting() && !props.switching && !menuOpen()}
                  onNext={playNext}
                />
              )}
            </Show>
            <PlayerControls
              time={media.time()}
              duration={media.duration()}
              buffered={media.buffered()}
              paused={media.paused()}
              volume={media.volume()}
              muted={media.muted()}
              fullscreen={fullscreen()}
              skipSeconds={SKIP_SECONDS}
              source={props.source}
              subtitle={stream.subtitle()}
              subtitleStyle={subtitleStyle.style()}
              onSubtitleStyle={subtitleStyle.update}
              onScrub={wake}
              onSeek={media.seek}
              onTogglePlay={media.toggle}
              onSkip={seekBy}
              onToggleMute={media.toggleMute}
              onVolume={media.setVolume}
              onAudio={stream.selectAudio}
              onSubtitle={stream.selectSubtitle}
              onQuality={stream.selectQuality}
              onMenuOpenChange={setMenuOpen}
              onToggleFullscreen={toggleFullscreen}
            />
          </div>
        </Show>
      </div>
    </div>
  );
}
