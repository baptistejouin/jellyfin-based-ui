export default function EmptyState(props: { text: string; class?: string }) {
  return <p class={['text-sm text-neutral-500', props.class]}>{props.text}</p>;
}
