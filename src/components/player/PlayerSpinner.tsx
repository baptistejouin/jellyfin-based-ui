import LoaderCircle from '@lucide/solid/icons/loader-circle';

export default function PlayerSpinner() {
  return (
    <div class="pointer-events-none absolute inset-0 grid place-items-center">
      <LoaderCircle class="size-12 animate-spin text-white/80" aria-label="Loading" />
    </div>
  );
}
