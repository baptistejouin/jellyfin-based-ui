import { createEffect, createMemo, createSignal, onSettled } from 'solid-js';

import type { SubtitleTrack } from '@/domain/playback';
import { assToVtt } from '@/utils/ass';
import { notify } from '@/utils/notices';

export type SubtitleSource = SubtitleTrack & { src: string };

type LocalTrack = SubtitleTrack & { url: string };

const LOAD_TIMEOUT_MS = 60_000;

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
    tracks().find(
      (track): track is LocalTrack => track.index === selected() && track.url !== undefined,
    ),
  );

  createEffect(selectedTrack, (track) => {
    if (!track || cache.has(track.url)) return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), LOAD_TIMEOUT_MS);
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
    tracks().flatMap((track): SubtitleSource[] => {
      const src = track.url === undefined ? undefined : loaded()[track.url];
      return src ? [{ ...track, src }] : [];
    }),
  );

  return { sources };
}
