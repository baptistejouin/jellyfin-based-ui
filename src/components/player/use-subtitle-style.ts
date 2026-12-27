import { createSignal } from 'solid-js';
import { z } from 'zod';

import { SUBTITLE_STYLE_STORAGE_KEY, SUBTITLE_SIZES, SUBTITLE_COLORS } from './constants';

const SubtitleStyle = z.object({
  size: z.enum(SUBTITLE_SIZES).catch('default'),
  color: z.enum(SUBTITLE_COLORS).catch('white'),
});
export type SubtitleStyle = z.output<typeof SubtitleStyle>;

function readStored(): SubtitleStyle {
  try {
    return SubtitleStyle.parse(
      JSON.parse(localStorage.getItem(SUBTITLE_STYLE_STORAGE_KEY) ?? '{}'),
    );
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
      localStorage.setItem(SUBTITLE_STYLE_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  return { style, update };
}
