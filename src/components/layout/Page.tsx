import { Title } from '@solidjs/meta';
import type { JSX } from '@solidjs/web';
import { children, Show, type ParentProps } from 'solid-js';

export default function Page(
  props: ParentProps<{
    title: string;
    heading?: string;
    actions?: JSX.Element;
    hero?: JSX.Element;
  }>,
) {
  const hero = children(() => props.hero);

  return (
    <main class="pb-8">
      <Title>{props.title} · Jellyfin</Title>
      <Show when={hero()}>
        <div class="has-[*]:-mt-(--header-height)">{hero()}</div>
      </Show>
      <div class="page-x space-y-8 pt-8">
        <Show when={props.heading}>
          {(heading) => (
            <div class="flex flex-wrap items-end justify-between gap-4">
              <h1 class="text-3xl font-semibold tracking-tight">{heading()}</h1>
              {props.actions}
            </div>
          )}
        </Show>
        {props.children}
      </div>
    </main>
  );
}
