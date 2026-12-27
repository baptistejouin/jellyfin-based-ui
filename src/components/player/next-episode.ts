import { CREDITS_MAX_SHARE, DEFAULT_CREDITS_SECONDS, LONG_EPISODE_CREDITS } from './constants';

function creditsSeconds(duration: number) {
  const match = LONG_EPISODE_CREDITS.find(({ minMinutes }) => duration >= minMinutes * 60);
  return match?.seconds ?? DEFAULT_CREDITS_SECONDS;
}

export function isInCredits(time: number, duration: number) {
  if (duration <= 0) return false;
  return duration - time <= Math.min(creditsSeconds(duration), duration * CREDITS_MAX_SHARE);
}
