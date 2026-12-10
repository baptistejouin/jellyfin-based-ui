import { createSignal, onSettled } from 'solid-js';

import { refreshLibrary } from '@/lib/mutations';

const RESET_MS = 3000;

export const REFRESH_LABELS = {
  idle: 'Refresh library',
  pending: 'Starting scan…',
  started: 'Library scan started',
  failed: "Couldn't start the scan",
};

type RefreshState = keyof typeof REFRESH_LABELS;

export function useLibraryRefresh() {
  const [state, setState] = createSignal<RefreshState>('idle');
  let timer: ReturnType<typeof setTimeout> | undefined;

  onSettled(() => () => clearTimeout(timer));

  const start = async () => {
    setState('pending');
    try {
      await refreshLibrary();
      setState('started');
    } catch {
      setState('failed');
    }
    timer = setTimeout(() => setState('idle'), RESET_MS);
  };

  return { state, start };
}
