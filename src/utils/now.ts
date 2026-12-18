import { createSignal, onSettled } from 'solid-js';

export function useNow(intervalMs = 60_000) {
  const [now, setNow] = createSignal(Date.now());
  onSettled(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  });
  return now;
}
