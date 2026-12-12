import { createSignal } from 'solid-js';
import { z } from 'zod';

const STORAGE_KEY = 'player-subtitle-style';

export const SUBTITLE_SIZES = ['default', 'small'] as const;
export const SUBTITLE_COLORS = ['white', 'yellow'] as const;

const SubtitleStyle = z.object({
  size: z.enum(SUBTITLE_SIZES).catch('default'),
  color: z.enum(SUBTITLE_COLORS).catch('white'),
});
export type SubtitleStyle = z.output<typeof SubtitleStyle>;

function readStored(): SubtitleStyle {
  try {
    return SubtitleStyle.parse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}'));
  } catch {
    return SubtitleStyle.parse({});
  }
}

export function useSubtitleStyle() {
  const [style, setStyle] = createSignal(readStored());

  const update = (change: Partial<SubtitleStyle>) => {
    const next = { ...style(), ...change };
    setStyle(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  return { style, update };
}
