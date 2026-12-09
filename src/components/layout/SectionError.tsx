import { errorMessage, useReportError } from '@/lib/errors';
import Button from '@/components/ui/Button';

export default function SectionError(props: { error: unknown; onRetry: () => void }) {
  useReportError('section', () => props.error);

  return (
    <div class="flex flex-wrap items-center gap-3 text-sm text-neutral-400">
      <p>{errorMessage(props.error)}</p>
      <Button size="sm" onClick={() => props.onRetry()}>
        Try again
      </Button>
    </div>
  );
}
