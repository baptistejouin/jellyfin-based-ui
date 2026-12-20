import { createEffect, createSignal, onSettled } from 'solid-js';

import type { PlaybackSource, PlaybackState } from '@/domain/playback';
import { errorMessage } from '@/lib/errors';
import { notify } from '@/utils/notices';
import { createPlaybackReporter } from '@/lib/playback-reporter';
import { attachSource } from '@/lib/playback-source';

const FINISH_TIMEOUT_MS = 2_000;
const START_TOLERANCE_SECONDS = 1.5;
const BUFFER_TOLERANCE_SECONDS = 0.5;

type Reporter = ReturnType<typeof createPlaybackReporter>;
type Switch = { position: number; resume: boolean };

function readState(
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

function bufferedEnd(element: HTMLVideoElement) {
  const { buffered, currentTime } = element;
  for (let index = 0; index < buffered.length; index++) {
    const start = buffered.start(index) - BUFFER_TOLERANCE_SECONDS;
    if (start <= currentTime && currentTime <= buffered.end(index)) return buffered.end(index);
  }
  return currentTime;
}

function readyLevel(element: HTMLVideoElement) {
  return element.paused ? HTMLMediaElement.HAVE_CURRENT_DATA : HTMLMediaElement.HAVE_FUTURE_DATA;
}

export function usePlayback(
  video: () => HTMLVideoElement,
  options: {
    source: () => PlaybackSource;
    startSeconds: () => number;
    subtitle: () => number;
    itemDuration: () => number | undefined;
    onEnded: () => void;
  },
) {
  const [paused, setPaused] = createSignal(true);
  const [waiting, setWaiting] = createSignal(true);
  const [time, setTime] = createSignal(() => options.startSeconds());
  const [mediaDuration, setMediaDuration] = createSignal(0);
  const [buffered, setBuffered] = createSignal(0);
  const [volume, setVolume] = createSignal(1);
  const [muted, setMuted] = createSignal(false);
  const [error, setError] = createSignal<string>();

  let reporter: Reporter | undefined;
  let concluded: Reporter | undefined;
  let target: number | undefined;
  let pending: Switch | undefined;
  let lastTime = 0;
  let advancing = false;

  const duration = () => options.itemDuration() || mediaDuration();
  const position = () => pending?.position ?? target ?? video().currentTime;

  const settle = (element: HTMLVideoElement) => {
    if (target === undefined) return;
    if (element.seeking) return;
    if (!advancing) {
      if (element.readyState < readyLevel(element)) return;
      if (Math.abs(element.currentTime - target) > START_TOLERANCE_SECONDS) return;
    }
    target = undefined;
    lastTime = element.currentTime;
  };

  const sync = () => {
    const element = video();
    settle(element);
    setPaused(
      pending ? !pending.resume : element.paused && !(target !== undefined && element.autoplay),
    );
    if (pending || target !== undefined) {
      setWaiting(true);
      setBuffered(position());
      return;
    }
    setTime(element.currentTime);
    setBuffered(bufferedEnd(element));
    if (element.seeking) setWaiting(true);
    else if (element.paused) setWaiting(element.readyState < HTMLMediaElement.HAVE_CURRENT_DATA);
    else setWaiting(!advancing && element.readyState < HTMLMediaElement.HAVE_FUTURE_DATA);
  };

  const conclude = () => {
    const current = reporter;
    if (!current) return Promise.resolve(true);
    const stopped = current.stop();
    if (current !== concluded) {
      concluded = current;
      void stopped.then((saved) => {
        if (!saved) notify("Couldn't save your progress");
      });
    }
    return stopped;
  };

  const halt = () => {
    advancing = false;
    lastTime = video().currentTime;
    sync();
  };

  onSettled(() => {
    const element = video();
    const listeners: Record<string, () => void> = {
      loadstart: halt,
      emptied: halt,
      waiting: halt,
      seeking: halt,
      loadedmetadata: sync,
      loadeddata: sync,
      canplay: sync,
      canplaythrough: sync,
      stalled: sync,
      progress: sync,
      play: sync,
      playing: () => {
        sync();
        reporter?.playing();
      },
      pause: () => {
        advancing = false;
        sync();
        reporter?.progress();
      },
      seeked: () => {
        sync();
        reporter?.progress();
      },
      timeupdate: () => {
        const current = element.currentTime;
        advancing = !element.paused && !element.seeking && current !== lastTime;
        lastTime = current;
        sync();
      },
      durationchange: () => {
        setMediaDuration(Number.isFinite(element.duration) ? element.duration : 0);
      },
      volumechange: () => {
        setVolume(element.volume);
        setMuted(element.muted);
        reporter?.progress();
      },
      ended: () => options.onEnded(),
    };
    const onPageHide = () => {
      concluded = reporter;
      void reporter?.stop();
    };

    for (const [type, listener] of Object.entries(listeners)) {
      element.addEventListener(type, listener);
    }
    window.addEventListener('pagehide', onPageHide);
    sync();
    return () => {
      for (const [type, listener] of Object.entries(listeners)) {
        element.removeEventListener(type, listener);
      }
      window.removeEventListener('pagehide', onPageHide);
      void conclude();
    };
  });

  createEffect(
    () => ({ source: options.source(), start: options.startSeconds() }),
    ({ source, start }) => {
      const element = video();
      const from = pending?.position ?? start;
      element.autoplay = pending?.resume ?? true;
      pending = undefined;
      target = from;
      advancing = false;
      lastTime = from;
      setError(undefined);
      setTime(from);

      const detach = attachSource(element, source, from, (err) => setError(errorMessage(err)));
      const current = createPlaybackReporter(
        source.session,
        () =>
          readState(element, position(), {
            audioStreamIndex: source.audioStreamIndex,
            subtitleStreamIndex: options.subtitle(),
          }),
        position,
        duration,
      );
      reporter = current;
      sync();

      return () => {
        void current.stop();
        detach();
      };
    },
  );

  const play = () => {
    const element = video();
    if (pending) pending.resume = true;
    else if (target !== undefined) element.autoplay = true;
    if (!pending && element.readyState >= HTMLMediaElement.HAVE_METADATA) {
      void element.play().catch(() => {});
    }
    sync();
  };

  const pause = () => {
    const element = video();
    if (pending) pending.resume = false;
    else if (target !== undefined) element.autoplay = false;
    element.pause();
    sync();
  };

  const toggle = () => {
    const element = video();
    const playing = pending
      ? pending.resume
      : !element.paused || (target !== undefined && element.autoplay);
    if (playing) pause();
    else play();
  };

  const seek = (seconds: number) => {
    const next = Math.min(Math.max(0, seconds), duration() || Infinity);
    setTime(next);
    if (pending) {
      pending.position = next;
      return;
    }
    if (target !== undefined) target = next;
    video().currentTime = next;
  };

  const skip = (delta: number) => seek(position() + delta);

  const capture = () => {
    const element = video();
    pending ??= {
      position: target ?? element.currentTime,
      resume: !element.paused || (target !== undefined && element.autoplay),
    };
    element.pause();
    sync();
    return pending.position;
  };

  const changeVolume = (value: number) => {
    const element = video();
    element.volume = value;
    element.muted = value === 0;
  };

  const toggleMute = () => {
    const element = video();
    element.muted = !element.muted;
  };

  const finish = () => {
    video().pause();
    return Promise.race([
      conclude(),
      new Promise<void>((done) => setTimeout(done, FINISH_TIMEOUT_MS)),
    ]);
  };

  return {
    paused,
    waiting,
    time,
    duration,
    buffered,
    volume,
    muted,
    error,
    toggle,
    seek,
    skip,
    capture,
    setVolume: changeVolume,
    toggleMute,
    finish,
  };
}
