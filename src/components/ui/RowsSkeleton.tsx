import { Repeat } from 'solid-js';

export default function RowsSkeleton(props: { count: number; class?: string }) {
  return (
    <div class={['space-y-1', props.class]} aria-hidden="true">
      <Repeat count={props.count}>{() => <div class="skeleton h-12" />}</Repeat>
    </div>
  );
}
