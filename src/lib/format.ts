import type { UserState, WatchItem } from '@/domain/media';
import { formatDuration, formatMinutes } from '@/utils/format';

export function formatEpisodeNumber(season?: number, episode?: number): string {
  return [season !== undefined && `S${season}`, episode !== undefined && `E${episode}`]
    .filter(Boolean)
    .join(':');
}

export function watchTimeLabel(item: WatchItem): string | undefined {
  const duration = formatDuration(item.remainingMinutes);
  if (!duration || item.progress === 0) return duration;
  return `${duration} left`;
}

export function watchSubtitle(item: WatchItem): string | undefined {
  if (item.kind === 'movie') return undefined;
  const episode = [formatEpisodeNumber(item.seasonNumber, item.episodeNumber), item.episodeTitle]
    .filter(Boolean)
    .join(' · ');
  return episode || undefined;
}

export function playLabel(runtimeMinutes: number | undefined, state: UserState) {
  const resuming = state.progress > 0 && !state.played;
  const action = resuming ? 'Resume' : 'Play';
  if (!runtimeMinutes) return { text: action, label: action };
  const text = resuming
    ? `${formatMinutes(Math.max(1, runtimeMinutes * (1 - state.progress)))} left`
    : formatMinutes(runtimeMinutes);
  return { text, label: `${action}, ${text}` };
}
