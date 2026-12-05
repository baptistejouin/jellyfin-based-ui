'use server';

import type { RequestAccount } from '@/domain/request';
import { seerrRequest } from './client';
import { guard } from './errors';
import { SeerrAccount } from './schemas';
import { asSeerrUser } from './users';

export async function getRequestAccount(token: string): Promise<RequestAccount> {
  return guard(() =>
    asSeerrUser(token, (userId) => seerrRequest('/auth/me', SeerrAccount, { userId })),
  );
}
