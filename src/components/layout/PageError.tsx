import { Title } from '@solidjs/meta';

import { errorMessage } from '@/lib/errors';
import { useReportError } from '@/utils/errors';
import Button from '@/components/ui/Button';

export default function PageError(props: { error: unknown; onRetry: () => void }) {
  useReportError('page', () => props.error);

  return (
    <main class="page-x grid min-h-[60vh] place-items-center text-center">
      <Title>Error · Jellyfin</Title>
      <div class="space-y-4">
        <p class="text-lg font-medium">{errorMessage(props.error)}</p>
        <Button variant="primary" onClick={() => props.onRetry()}>
          Try again
        </Button>
      </div>
    </main>
  );
}
