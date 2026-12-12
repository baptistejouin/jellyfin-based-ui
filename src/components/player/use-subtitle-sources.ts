import { createEffect, createMemo, createSignal, onSettled } from 'solid-js';

import type { SubtitleTrack } from '@/domain/playback';
import { assToVtt } from '@/lib/ass';

export type SubtitleSource = SubtitleTrack & { src: string };

async function convertAss(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Subtitle request failed: ${response.status}`);
  const vtt = assToVtt(await response.text());
  return URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' }));
}

export function useSubtitleSources(tracks: () => SubtitleTrack[], selected: () => number) {
  const [converted, setConverted] = createSignal<Record<string, string>>({});
  const requested = new Set<string>();
  const objectUrls: string[] = [];

  const selectedAssUrl = () => {
    const track = tracks().find((candidate) => candidate.index === selected());
    return track?.format === 'ass' ? track.url : undefined;
  };

  createEffect(selectedAssUrl, (url) => {
    if (!url || requested.has(url)) return;
    requested.add(url);
    convertAss(url)
      .then((objectUrl) => {
        objectUrls.push(objectUrl);
        setConverted((current) => ({ ...current, [url]: objectUrl }));
      })
      .catch(() => requested.delete(url));
  });

  onSettled(() => () => {
    for (const objectUrl of objectUrls) URL.revokeObjectURL(objectUrl);
  });

  return createMemo(() =>
    tracks().flatMap((track): SubtitleSource[] => {
      if (!track.url) return [];
      const src = track.format === 'ass' ? converted()[track.url] : track.url;
      return src ? [{ ...track, src }] : [];
    }),
  );
}
