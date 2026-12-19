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
      const list = video().textTracks;
      const selectedId = `subtitle-${index}`;
      const selectedMode: TextTrackMode = native ? 'showing' : 'hidden';
      let selected: TextTrack | undefined;

      const sync = () => {
        const cues = selected && !native ? Array.from(selected.activeCues ?? [], cueElement) : [];
        setCues(cues);
      };

      const enforce = () => {
        const next = Array.from(list).find((track) => track.id === selectedId);
        for (const track of Array.from(list)) {
          const mode = track === next ? selectedMode : 'disabled';
          if (track.mode !== mode) track.mode = mode;
        }
        if (next === selected) return;
        selected?.removeEventListener('cuechange', sync);
        selected = next;
        selected?.addEventListener('cuechange', sync);
        sync();
      };

      enforce();
      sync();
      list.addEventListener('change', enforce);
      list.addEventListener('addtrack', enforce);
      list.addEventListener('removetrack', enforce);
      return () => {
        list.removeEventListener('change', enforce);
        list.removeEventListener('addtrack', enforce);
        list.removeEventListener('removetrack', enforce);
        selected?.removeEventListener('cuechange', sync);
      };
    },
  );

  return cues;
}
