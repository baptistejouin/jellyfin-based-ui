import { createSignal, onSettled } from 'solid-js';

export function useAutoplaySlides(
  track: () => HTMLElement | undefined,
  count: () => number,
  intervalMs: number,
) {
  const [active, setActive] = createSignal(0);
  const [paused, setPaused] = createSignal(false);

  const goTo = (index: number) => {
    const element = track();
    if (!element) return;
    element.scrollTo({ left: index * element.clientWidth, behavior: 'smooth' });
  };

  const onScroll = () => {
    const element = track();
    if (!element) return;
    setActive(Math.round(element.scrollLeft / element.clientWidth));
  };

  onSettled(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      const total = count();
      if (paused() || document.hidden || total < 2) return;
      goTo((active() + 1) % total);
    }, intervalMs);
    return () => clearInterval(timer);
  });

  return { active, goTo, onScroll, pause: () => setPaused(true), resume: () => setPaused(false) };
}
