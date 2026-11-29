import { Show, type ParentProps } from 'solid-js';

export default function Section(
  props: ParentProps<{ title: string; count?: number; href?: string }>,
) {
  return (
    <section class="space-y-4">
      <div class="flex items-baseline justify-between gap-4">
        <h2 class="text-xl font-semibold tracking-tight">
          {props.title}
          <Show when={props.count !== undefined}>
            {' '}
            <span class="text-base font-normal text-neutral-500">{props.count}</span>
          </Show>
        </h2>
        <Show when={props.href}>
          {(href) => (
            <a href={href()} class="text-sm text-neutral-400 transition hover:text-white">
              See all
            </a>
          )}
        </Show>
      </div>
      {props.children}
    </section>
  );
}
