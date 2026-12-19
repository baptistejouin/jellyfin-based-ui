import { createEffect, createMemo, createSignal, onSettled } from 'solid-js';

import type { SubtitleTrack } from '@/domain/playback';
import { assToVtt } from '@/utils/ass';

export type SubtitleSource = SubtitleTrack & { src: string };
export type SubtitleStatus = 'idle' | 'loading' | 'ready' | 'error';

type LocalTrack = SubtitleTrack & { url: string };

async function convertAss(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Subtitle request failed: ${response.status}`);
  const vtt = assToVtt(await response.text());
  return URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' }));
}

function withAttempt(url: string, attempt: number): string {
  if (attempt === 0) return url;
  const busted = new URL(url, window.location.href);
  busted.searchParams.set('retry', String(attempt));
  return busted.href;
}

export function useSubtitleSources(tracks: () => SubtitleTrack[], selected: () => number) {
  const [attempts, setAttempts] = createSignal<Record<string, number>>({});
  const [converted, setConverted] = createSignal<Record<string, string>>({});
  const [failed, setFailed] = createSignal<Record<string, boolean>>({});
  const [settled, setSettled] = createSignal<Record<string, 'ready' | 'error'>>({});
  const requested = new Set<string>();
  const objectUrls: string[] = [];

  const requestUrl = (track: LocalTrack) => withAttempt(track.url, attempts()[track.url] ?? 0);

  const srcOf = (track: LocalTrack) => {
    const request = requestUrl(track);
    return track.format === 'ass' ? converted()[request] : request;
  };

  const selectedTrack = createMemo(() =>
    tracks().find(
      (track): track is LocalTrack => track.index === selected() && track.url !== undefined,
    ),
  );

  const selectedAssRequest = () => {
    const track = selectedTrack();
    return track?.format === 'ass' ? requestUrl(track) : undefined;
  };

  createEffect(selectedAssRequest, (url) => {
    if (!url || requested.has(url)) return;
    requested.add(url);
    convertAss(url)
      .then((objectUrl) => {
        objectUrls.push(objectUrl);
        setConverted((current) => ({ ...current, [url]: objectUrl }));
      })
      .catch(() => setFailed((current) => ({ ...current, [url]: true })));
  });

  onSettled(() => () => {
    for (const objectUrl of objectUrls) URL.revokeObjectURL(objectUrl);
  });

  const sources = createMemo(() =>
    tracks().flatMap((track): SubtitleSource[] => {
      if (track.url === undefined) return [];
      const src = srcOf({ ...track, url: track.url });
      return src ? [{ ...track, src }] : [];
    }),
  );

  const status = createMemo((): SubtitleStatus => {
    const track = selectedTrack();
    if (!track) return 'idle';
    const src = srcOf(track);
    if (src) return settled()[src] ?? 'loading';
    return failed()[requestUrl(track)] ? 'error' : 'loading';
  });

  const retry = () => {
    const track = selectedTrack();
    if (!track) return;
    setAttempts((current) => ({ ...current, [track.url]: (current[track.url] ?? 0) + 1 }));
  };

  const settle = (src: string, state: 'ready' | 'error') =>
    setSettled((current) => ({ ...current, [src]: state }));

  return {
    sources,
    status,
    retry,
    onTrackLoad: (src: string) => settle(src, 'ready'),
    onTrackError: (src: string) => settle(src, 'error'),
  };
}
