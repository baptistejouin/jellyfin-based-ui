import { createSignal } from 'solid-js';

import { formatClock } from '@/utils/format';

export default function Timeline(props: {
  time: number;
  duration: number;
  buffered: number;
  onScrub: () => void;
  onSeek: (seconds: number) => void;
}) {
  const [scrubTime, setScrubTime] = createSignal<number>();

  const shownTime = () => scrubTime() ?? props.time;
  const percent = (value: number) =>
    `${props.duration ? Math.min(1, value / props.duration) * 100 : 0}%`;

  return (
    <>
      <p class="mb-1 text-sm text-neutral-200 tabular-nums">
        {formatClock(shownTime())} / {formatClock(props.duration)}
      </p>
      <div class="group/seek relative flex h-5 items-center pointer-coarse:h-11">
        <div class="relative h-1 w-full overflow-hidden rounded-full bg-white/20 transition-[height] group-hover/seek:h-1.5 pointer-coarse:h-1.5">
          <div
            class="absolute inset-y-0 left-0 bg-white/30"
            style={{ width: percent(props.buffered) }}
          />
          <div class="absolute inset-y-0 left-0 bg-white" style={{ width: percent(shownTime()) }} />
        </div>
        <div
          class="pointer-events-none absolute size-3.5 -translate-x-1/2 rounded-full bg-white shadow pointer-coarse:size-4"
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
