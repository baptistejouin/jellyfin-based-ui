import { children, Show, type ParentProps } from 'solid-js';

export function Fact(props: ParentProps<{ label: string }>) {
  const content = children(() => props.children);
  const hasContent = () =>
    content.toArray().some((item) => item !== undefined && item !== null && item !== '');

  return (
    <Show when={hasContent()}>
      <dt class="text-sm text-neutral-500">{props.label}</dt>
      <dd class="-mt-3 text-sm text-neutral-200 sm:mt-0">{content()}</dd>
    </Show>
  );
}

export default function FactList(props: ParentProps) {
  return <dl class="grid max-w-4xl gap-x-8 gap-y-4 sm:grid-cols-[10rem_1fr]">{props.children}</dl>;
}
