import { useIsRouting } from '@solidjs/router';

export default function RouteProgress() {
  const routing = useIsRouting();

  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      aria-hidden={routing() ? undefined : 'true'}
      class={[
        'pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden transition-opacity',
        routing() ? 'opacity-100 delay-150' : 'opacity-0',
      ]}
    >
      <div class="motion-safe:animate-route-progress h-full w-2/5 bg-white" />
    </div>
  );
}
