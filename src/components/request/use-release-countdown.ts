import type { MediaKind } from '@/domain/media';
import { formatCountdown, formatDate, localDateMs } from '@/utils/format';
import { useNow } from '@/utils/now';

export function useReleaseCountdown(kind: () => MediaKind, releaseDate: () => string | undefined) {
  const now = useNow();

  const releaseMs = () => localDateMs(releaseDate());
  const upcoming = () => {
    const ms = releaseMs();
    return ms !== undefined && ms > now();
  };
  const countdown = () => {
    const ms = releaseMs();
    if (ms === undefined || !upcoming()) return undefined;
    const verb = kind() === 'series' ? 'Premieres' : 'Releases';
    return `${verb} in ${formatCountdown(ms, now())} · ${formatDate(releaseDate())}`;
  };

  return { upcoming, countdown };
}
