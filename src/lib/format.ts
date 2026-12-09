import type { UserState, WatchItem } from '@/domain/media';

export function formatDate(iso: string | undefined): string | undefined {
  if (!iso) return undefined;
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function localDateMs(iso: string | undefined): number | undefined {
  if (!iso) return undefined;
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const ms = day ? new Date(+day[1], +day[2] - 1, +day[3]).getTime() : Date.parse(iso);
  return Number.isNaN(ms) ? undefined : ms;
}

export function yearsBetween(fromIso: string, toIso?: string): number {
  const from = new Date(fromIso);
  const to = toIso ? new Date(toIso) : new Date();
  const years = to.getUTCFullYear() - from.getUTCFullYear();
  const monthDiff = to.getUTCMonth() - from.getUTCMonth();
  const beforeAnniversary =
    monthDiff < 0 || (monthDiff === 0 && to.getUTCDate() < from.getUTCDate());
  return beforeAnniversary ? years - 1 : years;
}

export function formatBytes(bytes: number | undefined): string | undefined {
  if (!bytes) return undefined;
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** exponent).toFixed(exponent > 2 ? 1 : 0)} ${units[exponent]}`;
}

export function formatBitrate(bitsPerSecond: number | undefined): string | undefined {
  if (!bitsPerSecond) return undefined;
  return bitsPerSecond >= 1_000_000
    ? `${(bitsPerSecond / 1_000_000).toFixed(1)} Mbps`
    : `${Math.round(bitsPerSecond / 1000)} kbps`;
}

export function formatLanguage(code: string | undefined): string | undefined {
  if (!code) return undefined;
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function formatDuration(minutes: number | undefined): string | undefined {
  if (!minutes) return undefined;
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  if (!hours) return `${rest} min`;
  return rest ? `${hours}h${String(rest).padStart(2, '0')}` : `${hours}h`;
}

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
    ? `${formatDuration(Math.max(1, runtimeMinutes * (1 - state.progress)))} left`
    : formatDuration(runtimeMinutes)!;
  return { text, label: `${action}, ${text}` };
}

export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export function formatTimeOfDay(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

const MONEY = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function formatMoney(amount: number | undefined): string | undefined {
  return amount ? MONEY.format(amount) : undefined;
}

export function formatCountdown(targetMs: number, nowMs: number): string {
  const minutes = Math.max(0, Math.ceil((targetMs - nowMs) / 60_000));
  const days = Math.floor(minutes / 1440);
  if (days >= 1) return `${days} ${days === 1 ? 'day' : 'days'}`;
  const hours = Math.floor(minutes / 60);
  if (hours >= 1) return `${hours}h ${minutes % 60}m`;
  return `${minutes}m`;
}
