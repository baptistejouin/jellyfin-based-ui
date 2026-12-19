import { Show } from 'solid-js';

import Button from './Button';

export type InlineErrorProps = {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  class?: string;
};

export default function InlineError(props: InlineErrorProps) {
  return (
    <div
      role="alert"
      class={['flex flex-wrap items-center gap-3 text-sm text-neutral-400', props.class]}
    >
      <p>{props.message}</p>
      <Show when={props.onRetry !== undefined}>
        <Button size="sm" onClick={() => props.onRetry?.()}>
          {props.retryLabel ?? 'Try again'}
        </Button>
      </Show>
    </div>
  );
}
