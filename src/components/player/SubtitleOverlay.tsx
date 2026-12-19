import { For } from 'solid-js';

import type { SubtitleStyle } from './use-subtitle-style';

const SIZE_CLASS = {
  default: 'text-[clamp(1.125rem,4.5vh,2.75rem)]',
  small: 'text-[clamp(0.9375rem,3.4vh,2rem)]',
};

const COLOR_CLASS = {
  white: 'text-white',
  yellow: 'text-yellow-300',
};

export default function SubtitleOverlay(props: { cues: HTMLElement[]; style: SubtitleStyle }) {
  return (
    <div
      aria-hidden="true"
      class={[
        'pointer-events-none absolute inset-x-0 flex flex-col items-center gap-1 px-[max(1.5rem,env(safe-area-inset-left),env(safe-area-inset-right))] text-center leading-snug font-semibold whitespace-pre-line [text-shadow:0_0_4px_rgb(0_0_0/0.6),0_0_14px_rgb(0_0_0/0.6)]',
        'bottom-[calc(max(2rem,7vh)+env(safe-area-inset-bottom))]',
        SIZE_CLASS[props.style.size],
        COLOR_CLASS[props.style.color],
      ]}
    >
      <For each={props.cues}>{(cue) => <p class="max-w-[min(90vw,60rem)]">{cue}</p>}</For>
    </div>
  );
}
