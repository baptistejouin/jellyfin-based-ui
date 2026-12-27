import { createSignal } from 'solid-js';

import { SUBTITLES_OFF, type PlaybackOptions, type PlaybackSource } from '@/domain/playback';
import { isLocalTrack } from './use-subtitle-sources';

export function useStreamOptions(
  capture: () => number,
  source: () => PlaybackSource,
  onChange: (options: PlaybackOptions) => void,
) {
  const [subtitle, setSubtitle] = createSignal(() => source().subtitleStreamIndex);

  const reload = (change: PlaybackOptions) => {
    const current = source();
    onChange({
      audioStreamIndex: current.audioStreamIndex,
      subtitleStreamIndex: subtitle(),
      maxBitrate: current.maxBitrate,
      ...change,
      startSeconds: capture(),
    });
  };

  const selectAudio = (index: number) => {
    if (index !== source().audioStreamIndex) reload({ audioStreamIndex: index });
  };

  const selectSubtitle = (index: number) => {
    if (index === subtitle()) return;
    const current = source();
    const local =
      index === SUBTITLES_OFF ||
      current.subtitleTracks.some((track) => track.index === index && isLocalTrack(track));
    const burnedIn = current.burnedSubtitleIndex !== undefined;
    if (local && !burnedIn) setSubtitle(index);
    else reload({ subtitleStreamIndex: index });
  };

  const selectQuality = (bitrate: number | undefined) => {
    if (bitrate !== source().maxBitrate) reload({ maxBitrate: bitrate });
  };

  return { subtitle, selectAudio, selectSubtitle, selectQuality };
}
