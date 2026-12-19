import type { PlaybackSource } from '@/domain/playback';

const QUALITY_PRESETS = [
  { height: 2160, bitrate: 60_000_000 },
  { height: 2160, bitrate: 40_000_000 },
  { height: 1080, bitrate: 20_000_000 },
  { height: 1080, bitrate: 10_000_000 },
  { height: 720, bitrate: 8_000_000 },
  { height: 720, bitrate: 4_000_000 },
  { height: 480, bitrate: 2_000_000 },
  { height: 360, bitrate: 1_000_000 },
];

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
