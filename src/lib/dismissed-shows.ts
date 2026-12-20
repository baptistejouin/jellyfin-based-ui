import type { DismissedShows, WatchItem } from '@/domain/media';

export function isDismissed(item: WatchItem, dismissed: DismissedShows): boolean {
  const dismissedAt = item.seriesId ? dismissed[item.seriesId] : undefined;
  if (dismissedAt === undefined) return false;
  const lastPlayedAt = Date.parse(item.lastPlayedAt ?? '') || 0;
  return lastPlayedAt <= dismissedAt;
}
