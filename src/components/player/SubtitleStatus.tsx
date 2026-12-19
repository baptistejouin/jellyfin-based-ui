import LoaderCircle from '@lucide/solid/icons/loader-circle';
import { Match, Switch } from 'solid-js';

import type { SubtitleStatus as Status } from './use-subtitle-sources';

const pillClass =
  'absolute bottom-[calc(11rem+env(safe-area-inset-bottom))] left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/75 px-4 py-2 text-sm font-medium whitespace-nowrap text-white shadow-lg';

export default function SubtitleStatus(props: { status: Status; onRetry: () => void }) {
  return (
    <Switch>
      <Match when={props.status === 'loading'}>
        <p role="status" class={[pillClass, 'animate-fade-in-late pointer-events-none']}>
          <LoaderCircle class="size-4 animate-spin" aria-hidden="true" />
          Loading subtitles…
        </p>
      </Match>
      <Match when={props.status === 'error'}>
        <p role="alert" class={[pillClass, 'animate-fade-in']}>
          Couldn't load subtitles
          <span aria-hidden="true" class="text-white/40">
            ·
          </span>
          <button
            type="button"
            class="-my-1 rounded px-1 py-1 font-semibold underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white"
            onClick={() => props.onRetry()}
          >
            Retry
          </button>
        </p>
      </Match>
    </Switch>
  );
}
