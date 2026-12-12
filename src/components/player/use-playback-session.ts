import { createEffect, createSignal } from 'solid-js';

import type { PlaybackSource } from '@/domain/playback';
import { errorMessage } from '@/lib/errors';
import { attachSource, createPlaybackReporter, readState } from '@/lib/player';

const FINISH_TIMEOUT_MS = 2_000;

export function usePlaybackSession(
  video: () => HTMLVideoElement,
  options: {
    source: () => PlaybackSource;
    startSeconds: () => number;
    subtitle: () => number;
    duration: () => number;
    onEnded: () => void;
  },
) {
  const [error, setError] = createSignal<string>();
  let stopCurrent: (() => Promise<void>) | undefined;

  createEffect(
    () => ({ source: options.source(), start: options.startSeconds() }),
    ({ source, start }) => {
      const element = video();
      setError(undefined);
      const detach = attachSource(element, source, start, (err) => setError(errorMessage(err)));
      const reporter = createPlaybackReporter(
        source.session,
        () =>
          readState(element, {
            audioStreamIndex: source.audioStreamIndex,
            subtitleStreamIndex: options.subtitle(),
          }),
        () => element.currentTime,
        options.duration,
      );
      stopCurrent = reporter.stop;
      const onProgress = () => reporter.progress();
      const onEnded = () => options.onEnded();
      const onPageHide = () => void reporter.stop();

      element.addEventListener('playing', reporter.playing);
      element.addEventListener('pause', onProgress);
      element.addEventListener('seeked', onProgress);
      element.addEventListener('volumechange', onProgress);
      element.addEventListener('ended', onEnded);
      window.addEventListener('pagehide', onPageHide);

      return () => {
        element.removeEventListener('playing', reporter.playing);
        element.removeEventListener('pause', onProgress);
        element.removeEventListener('seeked', onProgress);
        element.removeEventListener('volumechange', onProgress);
        element.removeEventListener('ended', onEnded);
        window.removeEventListener('pagehide', onPageHide);
        void reporter.stop();
        detach();
      };
    },
  );

  const finish = () => {
    video().pause();
    const stopped = stopCurrent?.() ?? Promise.resolve();
    return Promise.race([
      stopped,
      new Promise<void>((done) => setTimeout(done, FINISH_TIMEOUT_MS)),
    ]);
  };

  return { error, finish };
}
