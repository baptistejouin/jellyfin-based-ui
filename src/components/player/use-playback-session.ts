import { createEffect, createSignal } from 'solid-js';

import type { PlaybackSource, SubtitleTrack } from '../../domain/playback';
import { errorMessage } from '../../lib/errors';
import { attachSource, createPlaybackReporter, readState } from '../../lib/player';

export function usePlaybackSession(
  video: () => HTMLVideoElement,
  options: {
    source: () => PlaybackSource;
    startSeconds: () => number;
    subtitle: () => number;
    onEnded: () => void;
  },
) {
  const [error, setError] = createSignal<string>();

  createEffect(
    () => ({ source: options.source(), start: options.startSeconds() }),
    ({ source, start }) => {
      const element = video();
      setError(undefined);
      const detach = attachSource(element, source, start, (err) => setError(errorMessage(err)));
      const reporter = createPlaybackReporter(source.session, () =>
        readState(element, {
          audioStreamIndex: source.audioStreamIndex,
          subtitleStreamIndex: options.subtitle(),
        }),
      );
      const onProgress = () => reporter.progress();
      const onEnded = () => {
        reporter.stop();
        options.onEnded();
      };

      element.addEventListener('playing', reporter.playing);
      element.addEventListener('pause', onProgress);
      element.addEventListener('seeked', onProgress);
      element.addEventListener('volumechange', onProgress);
      element.addEventListener('ended', onEnded);
      window.addEventListener('pagehide', reporter.stop);

      return () => {
        element.removeEventListener('playing', reporter.playing);
        element.removeEventListener('pause', onProgress);
        element.removeEventListener('seeked', onProgress);
        element.removeEventListener('volumechange', onProgress);
        element.removeEventListener('ended', onEnded);
        window.removeEventListener('pagehide', reporter.stop);
        reporter.stop();
        detach();
      };
    },
  );

  return error;
}

export function useSubtitleTracks(
  video: () => HTMLVideoElement,
  index: () => number,
  tracks: () => SubtitleTrack[],
) {
  createEffect(
    () => ({ index: index(), tracks: tracks() }),
    ({ index }) => {
      for (const track of Array.from(video().textTracks)) {
        if (!track.id.startsWith('subtitle-')) continue;
        track.mode = track.id === `subtitle-${index}` ? 'showing' : 'disabled';
      }
    },
  );
}
