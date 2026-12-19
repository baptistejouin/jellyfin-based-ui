import { revalidate } from '@solidjs/router';
import { action, createOptimistic, isPending } from 'solid-js';

import { errorMessage } from '@/lib/errors';
import { reportError } from '@/utils/errors';
import { notify } from '@/utils/notices';

export function useOptimisticToggle(
  source: () => boolean,
  commit: (next: boolean) => Promise<void>,
  failure: string,
) {
  const [value, setValue] = createOptimistic(() => source());
  const pending = () => isPending(() => source());

  const toggle = action(function* () {
    const next = !value();
    setValue(next);
    try {
      yield commit(next);
      revalidate();
    } catch (error) {
      reportError('toggle', error);
      notify(`${failure}. ${errorMessage(error)}`);
    }
  });

  return { value, pending, toggle };
}
