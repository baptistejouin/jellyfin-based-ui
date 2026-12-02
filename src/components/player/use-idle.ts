import { createSignal, onSettled } from 'solid-js';

export function useIdle(delayMs: number) {
  const [idle, setIdle] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const wake = () => {
    setIdle(false);
    clearTimeout(timer);
    timer = setTimeout(() => setIdle(true), delayMs);
  };

  onSettled(() => () => clearTimeout(timer));

  return { idle, setIdle, wake };
}
