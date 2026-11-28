import { getLibraryApi, getShowApi, getUserDataApi } from '@jellyfin/sdk/lib/utils/api';
import { z } from 'zod';

import type { Episode, MediaDetails, MediaItem, MediaKind, Season } from '../../domain/media';
import { baseUrl, getApi } from './client';
import { call } from './errors';
import {
  ITEM_KIND,
  JellyfinDetails,
  JellyfinEpisode,
  JellyfinMedia,
  JellyfinSeason,
} from './schemas';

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

export function getItemDetails(id: string): Promise<MediaDetails> {
  return call(async () => {
    const { data } = await getLibraryApi(getApi()).getItem({ itemId: id });
    return JellyfinDetails.parse(data);
  });
}

export function getSeasons(seriesId: string): Promise<Season[]> {
  return call(async () => {
    const { data } = await getShowApi(getApi()).getSeasons({ seriesId, enableUserData: true });
    return z.array(JellyfinSeason).parse(data.Items ?? []);
  });
}

export function getEpisodes(seriesId: string, seasonId: string): Promise<Episode[]> {
  return call(async () => {
    const { data } = await getShowApi(getApi()).getEpisodes({
      seriesId,
      seasonId,
      fields: ['Overview'],
      enableUserData: true,
    });
    return z.array(JellyfinEpisode).parse(data.Items ?? []);
  });
}

export function setPlayed(id: string, played: boolean): Promise<void> {
  return call(async () => {
    const api = getUserDataApi(getApi());
    await (played ? api.markPlayedItem({ itemId: id }) : api.markUnplayedItem({ itemId: id }));
  });
}

export function setFavorite(id: string, favorite: boolean): Promise<void> {
  return call(async () => {
    const api = getUserDataApi(getApi());
    await (favorite
      ? api.markFavoriteItem({ itemId: id })
      : api.unmarkFavoriteItem({ itemId: id }));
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
