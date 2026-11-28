import { Title } from '@solidjs/meta';
import { Show, type ParentProps } from 'solid-js';

export default function Page(props: ParentProps<{ title: string; heading?: string }>) {
  return (
    <main class="page-x space-y-8 py-8">
      <Title>{props.title} · Jellyfin</Title>
      <Show when={props.heading}>
        {(heading) => <h1 class="text-3xl font-semibold tracking-tight">{heading()}</h1>}
      </Show>
      {props.children}
    </main>
  );
}
