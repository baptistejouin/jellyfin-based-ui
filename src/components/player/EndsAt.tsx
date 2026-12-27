import { createMemo } from 'solid-js';

import { formatTimeOfDay } from '@/utils/format';
import { useNow } from '@/utils/now';
import { ENDS_AT_TICK_MS, ENDS_AT_TOLERANCE_MS } from './constants';

export default function EndsAt(props: { time: number; duration: number }) {
  const now = useNow(ENDS_AT_TICK_MS);
  const endTimestamp = createMemo<number>((previous) => {
    const next = now() + Math.max(0, props.duration - props.time) * 1000;
    if (previous === undefined) return next;
    return Math.abs(next - previous) < ENDS_AT_TOLERANCE_MS ? previous : next;
  });

  return (
    <span class="px-2 text-sm whitespace-nowrap text-neutral-200 tabular-nums max-sm:hidden">
      Ends at {formatTimeOfDay(endTimestamp())}
    </span>
  );
}
