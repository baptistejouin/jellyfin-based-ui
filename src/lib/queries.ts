import { query } from '@solidjs/router';

import * as jellyfin from '../services/jellyfin';

export const getLibraryItems = query(jellyfin.getLibraryItems, 'library-items');
