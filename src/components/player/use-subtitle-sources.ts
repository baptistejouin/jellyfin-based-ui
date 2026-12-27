import { createEffect, createMemo, createSignal, onSettled } from 'solid-js';

import type { SubtitleTrack } from '@/domain/playback';
import { assToVtt } from '@/utils/ass';
import { notify } from '@/utils/notices';
import { SUBTITLE_LOAD_TIMEOUT_MS } from './constants';

export type SubtitleSource = SubtitleTrack & { src: string };

type LocalTrack = SubtitleTrack & { url: string };

export function isLocalTrack(track: SubtitleTrack): track is LocalTrack {
  return Boolean(track.url);
}

async function loadSubtitle(track: LocalTrack, signal: AbortSignal): Promise<string> {
  const response = await fetch(track.url, { signal });
  if (!response.ok) throw new Error(`Subtitle request failed: ${response.status}`);
  const text = await response.text();
  const vtt = track.format === 'ass' ? assToVtt(text) : text;
  return URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' }));
}

export function useSubtitleSources(tracks: () => SubtitleTrack[], selected: () => number) {
  const [loaded, setLoaded] = createSignal<Record<string, string>>({});
  const cache = new Map<string, string>();

  const selectedTrack = createMemo(() =>
    tracks()
      .filter(isLocalTrack)
      .find((track) => track.index === selected()),
  );

  createEffect(selectedTrack, (track) => {
    if (!track || cache.has(track.url)) return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SUBTITLE_LOAD_TIMEOUT_MS);
    let cancelled = false;
    loadSubtitle(track, controller.signal)
      .then((src) => {
        cache.set(track.url, src);
        setLoaded((current) => ({ ...current, [track.url]: src }));
      })
      .catch(() => {
        if (!cancelled) notify("Couldn't load subtitles");
      })
      .finally(() => clearTimeout(timer));
    return () => {
      cancelled = true;
      controller.abort();
    };
  });

  onSettled(() => () => {
    for (const objectUrl of cache.values()) URL.revokeObjectURL(objectUrl);
  });

  const sources = createMemo(() =>
    tracks()
      .filter(isLocalTrack)
      .flatMap((track): SubtitleSource[] => {
        const src = loaded()[track.url];
        return src ? [{ ...track, src }] : [];
      }),
  );

  return { sources };
}
