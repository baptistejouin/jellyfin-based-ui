import { createMemo } from 'solid-js';

import { formatTimeOfDay } from '@/utils/format';
import { useNow } from '@/utils/now';

const CLOCK_TICK_MS = 15_000;
const END_TOLERANCE_MS = 60_000;

export default function EndsAt(props: { time: number; duration: number }) {
  const now = useNow(CLOCK_TICK_MS);
  const endTimestamp = createMemo<number>((previous) => {
    const next = now() + Math.max(0, props.duration - props.time) * 1000;
    if (previous === undefined) return next;
    return Math.abs(next - previous) < END_TOLERANCE_MS ? previous : next;
  });

  return (
    <span class="px-2 text-sm whitespace-nowrap text-neutral-200 tabular-nums max-sm:hidden">
      Ends at {formatTimeOfDay(endTimestamp())}
    </span>
  );
}
