import type { LucideIcon } from '@lucide/solid';
import { dynamic } from '@solidjs/web';

export default function NavIcon(props: { icon: LucideIcon; class: string; strokeWidth: number }) {
  const Icon = dynamic(() => props.icon);
  return <Icon class={props.class} stroke-width={props.strokeWidth} aria-hidden="true" />;
}
