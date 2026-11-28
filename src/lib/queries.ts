import { query } from '@solidjs/router';

import * as jellyfin from '../services/jellyfin';

export const getLibraryItems = query(jellyfin.getLibraryItems, 'library-items');
export const getItemDetails = query(jellyfin.getItemDetails, 'item-details');
export const getSeasons = query(jellyfin.getSeasons, 'seasons');
export const getEpisodes = query(jellyfin.getEpisodes, 'episodes');
