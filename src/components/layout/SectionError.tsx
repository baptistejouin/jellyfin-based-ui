import { errorMessage } from '@/lib/errors';
import { useReportError } from '@/utils/errors';
import InlineError, { type InlineErrorProps } from '@/components/ui/InlineError';

export type SectionErrorProps = Omit<InlineErrorProps, 'message'> & {
  error: unknown;
  message?: string;
};

export default function SectionError(props: SectionErrorProps) {
  useReportError('section', () => props.error);

  return (
    <InlineError
      message={props.message ?? errorMessage(props.error)}
      onRetry={props.onRetry}
      retryLabel={props.retryLabel}
      class={props.class}
    />
  );
}
