import { revalidate } from '@solidjs/router';

import { ServiceError } from '@/domain/errors';
import type { PlaybackSession, PlaybackSource, PlaybackState } from '@/domain/playback';
import * as jellyfin from '@/services/jellyfin';

export { getPlaybackItem, getPlaybackSource } from '@/services/jellyfin';

const PROGRESS_INTERVAL_MS = 10_000;
const RECOVERY_WINDOW_MS = 3_000;
const WATCHED_RATIO = 0.9;

function playbackError(cause?: unknown) {
  return new ServiceError('playback-unavailable', { cause });
}

function attachNative(
  video: HTMLVideoElement,
  url: string,
  startSeconds: number,
  onFatal: (error: unknown) => void,
) {
  const onError = () => onFatal(playbackError(video.error));
  const onMetadata = () => {
    if (startSeconds > 0) video.currentTime = startSeconds;
  };
  video.addEventListener('error', onError);
  video.addEventListener('loadedmetadata', onMetadata, { once: true });
  video.src = url;
  return () => {
    video.removeEventListener('error', onError);
    video.removeEventListener('loadedmetadata', onMetadata);
  };
}

export function attachSource(
  video: HTMLVideoElement,
  source: PlaybackSource,
  startSeconds: number,
  onFatal: (error: unknown) => void,
): () => void {
  let detach: (() => void) | undefined;
  let disposed = false;

  if (source.isHls && jellyfin.preferHlsJs()) {
    import('hls.js')
      .then(({ default: Hls }) => {
        if (disposed) return;
        if (!Hls.isSupported()) {
          detach = attachNative(video, source.url, startSeconds, onFatal);
          return;
        }
        const hls = new Hls({
          startPosition: startSeconds,
          manifestLoadingTimeOut: 20_000,
          maxBufferLength: 30,
          maxMaxBufferLength: 30,
        });
        let lastRecovery = 0;
        let lastSwap = 0;
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (!data.fatal) return;
          const now = performance.now();
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            if (now - lastRecovery > RECOVERY_WINDOW_MS) {
              lastRecovery = now;
              hls.recoverMediaError();
              return;
            }
            if (now - lastSwap > RECOVERY_WINDOW_MS) {
              lastSwap = now;
              hls.swapAudioCodec();
              hls.recoverMediaError();
              return;
            }
          }
          onFatal(playbackError(data.error));
        });
        hls.loadSource(source.url);
        hls.attachMedia(video);
        detach = () => hls.destroy();
      })
      .catch((error: unknown) => {
        if (!disposed) onFatal(playbackError(error));
      });
  } else {
    detach = attachNative(video, source.url, startSeconds, onFatal);
  }

  return () => {
    disposed = true;
    detach?.();
    video.removeAttribute('src');
    video.load();
  };
}

export function readState(
  video: HTMLVideoElement,
  positionSeconds: number,
  tracks: Pick<PlaybackState, 'audioStreamIndex' | 'subtitleStreamIndex'>,
): PlaybackState {
  return {
    positionSeconds,
    paused: video.paused,
    muted: video.muted,
    volume: video.volume,
    ...tracks,
  };
}

const QUALITY_PRESETS = [
  { height: 2160, bitrate: 60_000_000 },
  { height: 2160, bitrate: 40_000_000 },
  { height: 1080, bitrate: 20_000_000 },
  { height: 1080, bitrate: 10_000_000 },
  { height: 720, bitrate: 8_000_000 },
  { height: 720, bitrate: 4_000_000 },
  { height: 480, bitrate: 2_000_000 },
  { height: 360, bitrate: 1_000_000 },
];

export type QualityOption = { label: string; bitrate?: number };

export function qualityOptions(source: PlaybackSource): QualityOption[] {
  const presets = QUALITY_PRESETS.filter(
    (preset) =>
      (!source.sourceBitrate || preset.bitrate < source.sourceBitrate) &&
      (!source.videoHeight || preset.height <= source.videoHeight),
  ).map((preset) => ({
    label: `${preset.height === 2160 ? '4K' : `${preset.height}p`} · ${preset.bitrate / 1_000_000} Mbps`,
    bitrate: preset.bitrate,
  }));
  return [{ label: 'Original' }, ...presets];
}

export function createPlaybackReporter(
  session: PlaybackSession,
  read: () => PlaybackState,
  position: () => number,
  duration: () => number,
) {
  let started = false;
  let stopping: Promise<void> | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;

  const progress = () => {
    if (!started || stopping) return;
    jellyfin.reportPlaybackProgress(session, read()).catch(() => {});
  };

  const finalize = async (positionSeconds: number) => {
    await jellyfin.reportPlaybackStopped(session, positionSeconds);
    const total = duration();
    if (total > 0 && positionSeconds / total >= WATCHED_RATIO) {
      await jellyfin.setPlayed(session.itemId, true);
    }
  };

  return {
    playing() {
      if (stopping) return;
      if (started) return progress();
      started = true;
      jellyfin.reportPlaybackStart(session, read()).catch(() => {});
      timer = setInterval(progress, PROGRESS_INTERVAL_MS);
    },
    progress,
    stop(): Promise<void> {
      if (!stopping) {
        clearInterval(timer);
        stopping = finalize(position())
          .catch(() => {})
          .finally(() => revalidate());
      }
      return stopping;
    },
  };
}
