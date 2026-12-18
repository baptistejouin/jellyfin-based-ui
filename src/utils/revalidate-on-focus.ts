import { revalidate } from '@solidjs/router';
import { onSettled } from 'solid-js';

export function useRevalidateOnFocus(minIntervalMs = 30_000) {
  onSettled(() => {
    let last = Date.now();

    const onFocus = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - last < minIntervalMs) return;
      last = Date.now();
      revalidate();
    };

    document.addEventListener('visibilitychange', onFocus);
    window.addEventListener('focus', onFocus);
    return () => {
      document.removeEventListener('visibilitychange', onFocus);
      window.removeEventListener('focus', onFocus);
    };
  });
}
