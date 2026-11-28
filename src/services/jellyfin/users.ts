import { getUserApi } from '@jellyfin/sdk/lib/utils/api';

import type { User } from '../../domain/user';
import { getApi } from './client';
import { call } from './errors';
import { JellyfinUser } from './schemas';

export function getCurrentUser(): Promise<User> {
  return call(async () => {
    const { data } = await getUserApi(getApi()).getCurrentUser();
    return JellyfinUser.parse(data);
  });
}
