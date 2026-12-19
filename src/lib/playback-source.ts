import { ServiceError } from '@/domain/errors';
import type { PlaybackSource } from '@/domain/playback';
import * as jellyfin from '@/services/jellyfin';

export { getPlaybackItem, getPlaybackSource } from '@/services/jellyfin';

const RECOVERY_WINDOW_MS = 3_000;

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
