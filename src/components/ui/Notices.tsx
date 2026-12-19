import X from '@lucide/solid/icons/x';
import { For } from 'solid-js';

import { dismiss, notices } from '@/utils/notices';

export default function Notices() {
  return (
    <div
      aria-live="polite"
      class="pointer-events-none fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom)+0.75rem)] z-[70] flex flex-col items-center gap-2 px-4 md:right-6 md:bottom-6 md:left-auto md:items-end"
    >
      <For each={notices()}>
        {(notice) => (
          <div
            role="status"
            class="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-900/95 py-2.5 pr-2 pl-4 text-sm text-neutral-100 shadow-lg shadow-black/40 backdrop-blur"
          >
            <p class="min-w-0 flex-1">{notice.message}</p>
            <button
              type="button"
              aria-label="Dismiss"
              class="grid size-8 shrink-0 place-items-center rounded-full text-neutral-400 transition outline-none hover:bg-neutral-800 hover:text-white focus-visible:bg-neutral-800 focus-visible:text-white"
              onClick={() => dismiss(notice.id)}
            >
              <X class="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </For>
    </div>
  );
}
