import type { ParentProps } from 'solid-js';

import GroupLabel from '@/components/ui/GroupLabel';

export default function ResultGroup(props: ParentProps<{ title: string }>) {
  return (
    <section class="space-y-6">
      <GroupLabel>{props.title}</GroupLabel>
      {props.children}
    </section>
  );
}
