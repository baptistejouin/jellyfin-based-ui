import { onSettled } from 'solid-js';

export function useHeaderHeight(header: () => HTMLElement | undefined) {
  onSettled(() => {
    const element = header();
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      document.documentElement.style.setProperty(
        '--header-height',
        `${entry.borderBoxSize[0].blockSize}px`,
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  });
}
