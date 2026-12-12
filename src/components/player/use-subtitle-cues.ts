import { createEffect, createSignal, onSettled } from 'solid-js';

import type { SubtitleTrack } from '@/domain/playback';

function cueElement(cue: TextTrackCue) {
  const line = document.createElement('span');
  if (cue instanceof VTTCue) line.append(cue.getCueAsHTML());
  return line;
}

export function useSubtitleCues(
  video: () => HTMLVideoElement,
  index: () => number,
  tracks: () => SubtitleTrack[],
) {
  const [cues, setCues] = createSignal<HTMLElement[]>([]);
  const [nativeFullscreen, setNativeFullscreen] = createSignal(false);

  onSettled(() => {
    const element = video();
    const begin = () => setNativeFullscreen(true);
    const end = () => setNativeFullscreen(false);
    element.addEventListener('webkitbeginfullscreen', begin);
    element.addEventListener('webkitendfullscreen', end);
    return () => {
      element.removeEventListener('webkitbeginfullscreen', begin);
      element.removeEventListener('webkitendfullscreen', end);
    };
  });

  createEffect(
    () => ({ index: index(), tracks: tracks(), native: nativeFullscreen() }),
    ({ index, native }) => {
      const selectedId = `subtitle-${index}`;
      let selected: TextTrack | undefined;
      for (const track of Array.from(video().textTracks)) {
        if (!track.id.startsWith('subtitle-')) continue;
        if (track.id !== selectedId) {
          track.mode = 'disabled';
          continue;
        }
        track.mode = native ? 'showing' : 'hidden';
        selected = track;
      }
      if (!selected || native) {
        setCues([]);
        return;
      }
      const track = selected;
      const sync = () => setCues(Array.from(track.activeCues ?? [], cueElement));
      sync();
      track.addEventListener('cuechange', sync);
      return () => track.removeEventListener('cuechange', sync);
    },
  );

  return cues;
}
