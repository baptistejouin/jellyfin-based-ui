import type { JSX } from '@solidjs/web';
import { Show, type ParentProps } from 'solid-js';

export default function MaybeLink(props: ParentProps<{ href?: string; class?: JSX.ClassValue }>) {
  return (
    <Show when={props.href} fallback={<span class={props.class}>{props.children}</span>}>
      {(href) => (
        <a href={href()} class={props.class}>
          {props.children}
        </a>
      )}
    </Show>
  );
}
