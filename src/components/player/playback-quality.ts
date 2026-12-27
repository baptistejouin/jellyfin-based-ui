import type { PlaybackSource } from '@/domain/playback';
import { QUALITY_PRESETS } from './constants';

export type QualityOption = { label: string; bitrate?: number };

export function qualityOptions(source: PlaybackSource): QualityOption[] {
  const presets = QUALITY_PRESETS.filter(
    (preset) =>
      (!source.sourceBitrate || preset.bitrate < source.sourceBitrate) &&
      (!source.videoHeight || preset.height <= source.videoHeight),
  ).map((preset) => ({
    label: `${preset.height === 2160 ? '4K' : `${preset.height}p`} · ${preset.bitrate / 1_000_000} Mbps`,
    bitrate: preset.bitrate,
  }));
  return [{ label: 'Original' }, ...presets];
}
