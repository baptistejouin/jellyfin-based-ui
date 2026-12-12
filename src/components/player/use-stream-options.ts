import { createSignal } from 'solid-js';

import { SUBTITLES_OFF, type PlaybackOptions, type PlaybackSource } from '@/domain/playback';

export function useStreamOptions(
  video: () => HTMLVideoElement,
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
      startSeconds: video().currentTime,
    });
  };

  const selectAudio = (index: number) => {
    if (index !== source().audioStreamIndex) reload({ audioStreamIndex: index });
  };

  const selectSubtitle = (index: number) => {
    if (index === subtitle()) return;
    const current = source();
    const track = current.subtitleTracks.find((candidate) => candidate.index === index);
    const local = index === SUBTITLES_OFF || track?.url !== undefined;
    if (local && current.burnedSubtitleIndex === undefined) setSubtitle(index);
    else reload({ subtitleStreamIndex: index });
  };

  const selectQuality = (bitrate: number | undefined) => {
    if (bitrate !== source().maxBitrate) reload({ maxBitrate: bitrate });
  };

  return { subtitle, selectAudio, selectSubtitle, selectQuality };
}
