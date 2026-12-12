import { z } from 'zod';

export const PlaybackItem = z.object({
  id: z.string(),
  kind: z.enum(['movie', 'episode']),
  title: z.string(),
  subtitle: z.string().optional(),
  seriesId: z.string().optional(),
  seasonNumber: z.number().optional(),
  startSeconds: z.number().min(0),
  durationSeconds: z.number().optional(),
  backdropUrl: z.string().optional(),
});
export type PlaybackItem = z.output<typeof PlaybackItem>;

export const PlayMethod = z.enum(['DirectPlay', 'DirectStream', 'Transcode']);
export type PlayMethod = z.output<typeof PlayMethod>;

export const AudioTrack = z.object({
  index: z.number(),
  label: z.string(),
});
export type AudioTrack = z.output<typeof AudioTrack>;

export const SubtitleTrack = z.object({
  index: z.number(),
  label: z.string(),
  language: z.string().optional(),
  url: z.string().optional(),
  format: z.enum(['vtt', 'ass']),
});
export type SubtitleTrack = z.output<typeof SubtitleTrack>;

export const SUBTITLES_OFF = -1;

export const PlaybackOptions = z.object({
  audioStreamIndex: z.number().optional(),
  subtitleStreamIndex: z.number().optional(),
  maxBitrate: z.number().optional(),
  startSeconds: z.number().optional(),
});
export type PlaybackOptions = z.output<typeof PlaybackOptions>;

export const PlaybackSession = z.object({
  itemId: z.string(),
  mediaSourceId: z.string(),
  playSessionId: z.string(),
  method: PlayMethod,
});
export type PlaybackSession = z.output<typeof PlaybackSession>;

export const PlaybackSource = z.object({
  session: PlaybackSession,
  url: z.string(),
  isHls: z.boolean(),
  audioTracks: z.array(AudioTrack),
  subtitleTracks: z.array(SubtitleTrack),
  audioStreamIndex: z.number().optional(),
  subtitleStreamIndex: z.number(),
  burnedSubtitleIndex: z.number().optional(),
  sourceBitrate: z.number().optional(),
  videoHeight: z.number().optional(),
  maxBitrate: z.number().optional(),
});
export type PlaybackSource = z.output<typeof PlaybackSource>;

export const PlaybackState = z.object({
  positionSeconds: z.number(),
  paused: z.boolean(),
  muted: z.boolean(),
  volume: z.number().min(0).max(1),
  audioStreamIndex: z.number().optional(),
  subtitleStreamIndex: z.number().optional(),
});
export type PlaybackState = z.output<typeof PlaybackState>;
