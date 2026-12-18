import { flush, onSettled } from 'solid-js';

export function whenVisible(onVisible: () => void, rootMargin = '0px 0px 1200px') {
  let el: HTMLElement | undefined;

  onSettled(() => {
    const target = el;
    if (!target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        onVisible();
        flush();
        observer.unobserve(target);
        observer.observe(target);
      },
      { rootMargin },
    );
    observer.observe(target);
    return () => observer.disconnect();
  });

  return (next: HTMLElement) => {
    el = next;
  };
}
