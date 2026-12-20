import { query } from '@solidjs/router';

import type { Recommendation } from '@/domain/media';
import { getFeaturedCandidates, getFeaturedItems, getMovieRecommendations } from './queries';
import { dailyPick, hourlyPick } from '@/utils/shuffle';

const FEATURED_COUNT = 6;

export const getDailyFeatured = query(
  async () => getFeaturedItems(dailyPick(await getFeaturedCandidates(), FEATURED_COUNT)),
  'daily-featured',
);

export const getHourlyRecommendation = query(async (): Promise<Recommendation | undefined> => {
  const recommendations = await getMovieRecommendations();
  const [reason] = hourlyPick([...new Set(recommendations.map((item) => item.reason))], 1);
  const matching = recommendations.filter((item) => item.reason === reason);
  return hourlyPick(matching, 1)[0];
}, 'hourly-recommendation');
