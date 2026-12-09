import ExternalLink from '@lucide/solid/icons/external-link';

import OutboundLink from '@/components/ui/OutboundLink';

export default function FullCreditsLink(props: { href: string; compact?: boolean }) {
  return (
    <OutboundLink href={props.href} class="group flex items-center gap-3">
      <span
        class={[
          'grid shrink-0 place-items-center rounded-md bg-neutral-900 text-neutral-400 ring-1 ring-white/10 transition group-hover:text-white group-hover:ring-white/40',
          props.compact ? 'size-10' : 'size-12',
        ]}
      >
        <ExternalLink class="size-4" aria-hidden="true" />
      </span>
      <span class="leading-tight">
        <span class="block text-base font-medium text-neutral-300 transition group-hover:text-white">
          Full cast & crew
        </span>
        {!props.compact && <span class="block text-sm text-neutral-500">on TMDB</span>}
      </span>
      {props.compact && <span class="text-base text-neutral-500">on TMDB</span>}
    </OutboundLink>
  );
}
