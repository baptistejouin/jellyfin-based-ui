import { createSignal } from 'solid-js';

const loadedPages = new Map<string, number>();

type PageKey = readonly (string | number)[];

export function useLoadedPages(key: () => PageKey, totalPages: () => number) {
  const storageKey = () => JSON.stringify(key());
  const [requested, setRequested] = createSignal(() => loadedPages.get(storageKey()) ?? 1);
  const pages = () => Math.max(1, Math.min(requested(), totalPages()));
  const hasMore = () => pages() < totalPages();

  const remember = (count: number) => {
    loadedPages.set(storageKey(), count);
  };

  const loadMore = () => {
    if (!hasMore()) return;
    const next = pages() + 1;
    remember(next);
    setRequested(next);
  };

  return { requested, pages, hasMore, loadMore, remember };
}
