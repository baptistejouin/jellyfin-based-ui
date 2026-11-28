import { revalidate } from '@solidjs/router';
import { action, createOptimistic, isPending } from 'solid-js';

export function useOptimisticToggle(
  source: () => boolean,
  commit: (next: boolean) => Promise<void>,
) {
  const [value, setValue] = createOptimistic(() => source());
  const pending = () => isPending(() => source());

  const toggle = action(function* () {
    const next = !value();
    setValue(next);
    try {
      yield commit(next);
      revalidate();
    } catch {}
  });

  return { value, pending, toggle };
}
