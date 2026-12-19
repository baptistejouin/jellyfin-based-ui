import { LinkButton } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <main class="grid min-h-screen place-items-center text-center">
      <div class="space-y-4">
        <h1 class="text-2xl font-semibold">Page not found</h1>
        <LinkButton href="/" variant="primary">
          Go home
        </LinkButton>
      </div>
    </main>
  );
}
