import { createMemo, createSignal, onSettled, Show } from 'solid-js';

import { formatClock, formatTimeOfDay } from '@/lib/format';

const CLOCK_TICK_MS = 15_000;
const END_TOLERANCE_MS = 60_000;

export default function Timeline(props: {
  time: number;
  duration: number;
  buffered: number;
  onScrub: () => void;
  onSeek: (seconds: number) => void;
}) {
  const [scrubTime, setScrubTime] = createSignal<number>();
  const [now, setNow] = createSignal(Date.now());

  const shownTime = () => scrubTime() ?? props.time;
  const percent = (value: number) =>
    `${props.duration ? Math.min(1, value / props.duration) * 100 : 0}%`;
  const endTimestamp = createMemo<number>((previous) => {
    now();
    const next = Date.now() + Math.max(0, props.duration - shownTime()) * 1000;
    const scrubbing = scrubTime() !== undefined;
    if (previous === undefined || scrubbing) return next;
    return Math.abs(next - previous) < END_TOLERANCE_MS ? previous : next;
  });
  const endsAt = () => formatTimeOfDay(endTimestamp());

  onSettled(() => {
    const clock = setInterval(() => setNow(Date.now()), CLOCK_TICK_MS);
    return () => clearInterval(clock);
  });

  return (
    <>
      <div class="mb-1 flex items-baseline justify-between gap-4 text-sm text-neutral-200 tabular-nums">
        <span>
          {formatClock(shownTime())} / {formatClock(props.duration)}
        </span>
        <Show when={props.duration > 0}>
          <span>Ends at {endsAt()}</span>
        </Show>
      </div>
      <div class="group/seek relative flex h-5 items-center">
        <div class="relative h-1 w-full overflow-hidden rounded-full bg-white/20 transition-[height] group-hover/seek:h-1.5">
          <div
            class="absolute inset-y-0 left-0 bg-white/30"
            style={{ width: percent(props.buffered) }}
          />
          <div class="absolute inset-y-0 left-0 bg-white" style={{ width: percent(shownTime()) }} />
        </div>
        <div
          class="pointer-events-none absolute size-3.5 -translate-x-1/2 rounded-full bg-white shadow"
          style={{ left: percent(shownTime()) }}
        />
        <input
          type="range"
          min="0"
          max={props.duration}
          step="1"
          value={shownTime()}
          aria-label="Seek"
          aria-valuetext={`${formatClock(shownTime())} of ${formatClock(props.duration)}`}
          class="absolute inset-0 w-full cursor-pointer opacity-0"
          onInput={(event) => {
            setScrubTime(event.currentTarget.valueAsNumber);
            props.onScrub();
          }}
          onChange={(event) => {
            props.onSeek(event.currentTarget.valueAsNumber);
            setScrubTime(undefined);
          }}
        />
      </div>
    </>
  );
}
