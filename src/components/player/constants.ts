export const SKIP_SECONDS = 10;
export const IDLE_MS = 3_000;

export const NEXT_EPISODE_COUNTDOWN_MS = 7_000;
export const CREDITS_MAX_SHARE = 0.1;
export const DEFAULT_CREDITS_SECONDS = 30;
export const LONG_EPISODE_CREDITS = [
  { minMinutes: 50, seconds: 40 },
  { minMinutes: 40, seconds: 35 },
];

export const FINISH_TIMEOUT_MS = 2_000;
export const START_TOLERANCE_SECONDS = 1.5;
export const BUFFER_TOLERANCE_SECONDS = 0.5;

export const ENDS_AT_TICK_MS = 15_000;
export const ENDS_AT_TOLERANCE_MS = 60_000;

export const QUALITY_PRESETS = [
  { height: 2160, bitrate: 60_000_000 },
  { height: 2160, bitrate: 40_000_000 },
  { height: 1080, bitrate: 20_000_000 },
  { height: 1080, bitrate: 10_000_000 },
  { height: 720, bitrate: 8_000_000 },
  { height: 720, bitrate: 4_000_000 },
  { height: 480, bitrate: 2_000_000 },
  { height: 360, bitrate: 1_000_000 },
];

export const SUBTITLE_LOAD_TIMEOUT_MS = 60_000;
export const SUBTITLE_STYLE_STORAGE_KEY = 'player-subtitle-style';
export const SUBTITLE_SIZES = ['default', 'small'] as const;
export const SUBTITLE_COLORS = ['white', 'yellow'] as const;
