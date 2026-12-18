import { query } from '@solidjs/router';

import { optional } from '@/utils/errors';
import { getCatalogDetails, getItemDetails } from './queries';

export const getLocalizedItemDetails = query(async (id: string) => {
  const details = await getItemDetails(id);
  if (!details.tmdbId) return details;
  const catalog = await optional(
    getCatalogDetails(details.kind, details.tmdbId),
    'localized-details',
  );
  if (!catalog) return details;
  return {
    ...details,
    title: catalog.title || details.title,
    overview: catalog.overview ?? details.overview,
    tagline: catalog.tagline ?? details.tagline,
  };
}, 'localized-item-details');
