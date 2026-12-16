import { createSignal, onSettled } from 'solid-js';

export function useMediaState(video: () => HTMLVideoElement, startSeconds: () => number) {
  const [paused, setPaused] = createSignal(true);
  const [waiting, setWaiting] = createSignal(true);
  const [time, setTime] = createSignal(() => startSeconds());
  const [duration, setDuration] = createSignal(0);
  const [buffered, setBuffered] = createSignal(0);
  const [volume, setVolume] = createSignal(1);
  const [muted, setMuted] = createSignal(false);

  onSettled(() => {
    const element = video();
    const syncWaiting = () => {
      const ready = element.paused
        ? HTMLMediaElement.HAVE_CURRENT_DATA
        : HTMLMediaElement.HAVE_FUTURE_DATA;
      setWaiting(element.readyState < ready || element.seeking);
    };
    const syncPlayback = () => {
      setPaused(element.paused);
      syncWaiting();
    };
    const listeners: Record<string, () => void> = {
      loadstart: syncWaiting,
      emptied: syncWaiting,
      loadeddata: syncWaiting,
      canplay: syncWaiting,
      canplaythrough: syncWaiting,
      waiting: syncWaiting,
      stalled: syncWaiting,
      seeking: syncWaiting,
      seeked: syncWaiting,
      play: syncPlayback,
      playing: syncPlayback,
      pause: syncPlayback,
      timeupdate: () => {
        setTime(element.currentTime);
        syncWaiting();
      },
      durationchange: () => setDuration(Number.isFinite(element.duration) ? element.duration : 0),
      progress: () => {
        const ranges = element.buffered;
        setBuffered(ranges.length ? ranges.end(ranges.length - 1) : 0);
      },
      volumechange: () => {
        setVolume(element.volume);
        setMuted(element.muted);
      },
    };

    for (const [type, listener] of Object.entries(listeners)) {
      element.addEventListener(type, listener);
    }
    syncPlayback();
    return () => {
      for (const [type, listener] of Object.entries(listeners)) {
        element.removeEventListener(type, listener);
      }
    };
  });

  return { paused, waiting, time, setTime, duration, buffered, volume, muted };
}
