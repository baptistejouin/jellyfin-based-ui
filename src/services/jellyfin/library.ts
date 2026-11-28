import { getLibraryApi } from '@jellyfin/sdk/lib/utils/api';
import { z } from 'zod';

import type { MediaItem, MediaKind } from '../../domain/media';
import { baseUrl, getApi } from './client';
import { call } from './errors';
import { ITEM_KIND, JellyfinMedia } from './schemas';

export function getLibraryItems(kind: MediaKind): Promise<MediaItem[]> {
  return call(async () => {
    const { data } = await getLibraryApi(getApi()).getItems({
      includeItemTypes: [ITEM_KIND[kind]],
      recursive: true,
      sortBy: ['SortName'],
      enableImageTypes: ['Primary', 'Backdrop', 'Logo'],
      imageTypeLimit: 1,
      enableUserData: false,
    });
    return z.array(JellyfinMedia).parse(data.Items ?? []);
  });
}

export function refreshLibrary(): Promise<void> {
  return call(async () => {
    await getLibraryApi(getApi()).refreshLibrary();
  });
}

export function dashboardUrl(): string {
  return `${baseUrl()}/web/`;
}
