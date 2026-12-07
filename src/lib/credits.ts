import { createMemo } from 'solid-js';

import type { CatalogExtras, CrewGroup, LibraryDetails, MediaDetails } from '@/domain/media';
import { optional } from './episodes';
import { getCatalogDetails } from './queries';

const NO_EXTRAS: CatalogExtras = { cast: [], crew: [] };

export function useCatalogExtras(details: () => LibraryDetails | MediaDetails) {
  return createMemo(async (): Promise<CatalogExtras> => {
    const item = details();
    if ('cast' in item) return item;
    if (!item.tmdbId) return NO_EXTRAS;
    const catalog = await optional(getCatalogDetails(item.kind, item.tmdbId), 'catalog-extras');
    return catalog ?? NO_EXTRAS;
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
