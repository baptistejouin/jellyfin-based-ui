import { onSettled } from 'solid-js';

export function useHeaderHeight(header: () => HTMLElement | undefined) {
  onSettled(() => {
    const element = header();
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const size = entry?.borderBoxSize[0];
      if (size)
        document.documentElement.style.setProperty('--header-height', `${size.blockSize}px`);
    });
    observer.observe(element);
    return () => observer.disconnect();
  });
}
