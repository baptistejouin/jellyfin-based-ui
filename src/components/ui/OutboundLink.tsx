import type { JSX } from '@solidjs/web';

export default function OutboundLink(props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a target="_blank" rel="noopener noreferrer" {...props} />;
}
