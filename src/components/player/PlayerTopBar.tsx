import ArrowLeft from '@lucide/solid/icons/arrow-left';
import { Show } from 'solid-js';

import ControlButton from './ControlButton';

export default function PlayerTopBar(props: {
  title: string;
  subtitle?: string;
  onBack: () => void;
}) {
  return (
    <div class="pointer-events-auto flex items-center gap-3 bg-linear-to-b from-black/80 to-transparent px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-12 sm:px-6">
      <ControlButton label="Back" onClick={props.onBack}>
        <ArrowLeft class="size-6" aria-hidden="true" />
      </ControlButton>
      <div class="min-w-0">
        <h1 class="truncate text-lg font-semibold">{props.title}</h1>
        <Show when={props.subtitle}>
          {(subtitle) => <p class="truncate text-sm text-neutral-300">{subtitle()}</p>}
        </Show>
      </div>
    </div>
  );
}
