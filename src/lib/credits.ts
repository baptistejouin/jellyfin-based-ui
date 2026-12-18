import { createMemo } from 'solid-js';

import type { CatalogExtras, CrewGroup, LibraryDetails, MediaDetails } from '@/domain/media';
import { optional } from '@/utils/errors';
import { getCatalogDetails } from './queries';

export function useCatalogExtras(details: () => LibraryDetails | MediaDetails) {
  return createMemo(async (): Promise<CatalogExtras> => {
    const item = details();
    if ('cast' in item) return item;
    if (!item.tmdbId) return item.credits;
    const catalog = await optional(getCatalogDetails(item.kind, item.tmdbId), 'catalog-extras');
    if (!catalog || (catalog.cast.length === 0 && catalog.crew.length === 0)) return item.credits;
    return catalog;
  });
}

export function primaryCredit(crew: CrewGroup[], limit?: number) {
  for (const [role, label] of [
    ['Director', 'Directed by'],
    ['Creator', 'Created by'],
  ] as const) {
    const people = crew.find((group) => group.role === role)?.people;
    if (people?.length) return { label, people: people.slice(0, limit) };
  }
  return undefined;
}
