import { z } from 'zod';

import type { RequestAccount } from '@/domain/request';

const Permission = {
  ADMIN: 2,
  REQUEST: 32,
  AUTO_APPROVE: 128,
  AUTO_APPROVE_MOVIE: 256,
  AUTO_APPROVE_TV: 512,
  REQUEST_MOVIE: 262144,
  REQUEST_TV: 524288,
} as const;

export const SeerrUserId = z
  .object({ id: z.number().int().positive() })
  .transform((user) => user.id);

export const SeerrUserIds = z.array(SeerrUserId);

export const SeerrAccount = z
  .object({ permissions: z.number().int() })
  .transform(({ permissions }): RequestAccount => {
    const has = (flag: number) => (permissions & (flag | Permission.ADMIN)) !== 0;
    return {
      canRequestMovies: has(Permission.REQUEST) || has(Permission.REQUEST_MOVIE),
      canRequestSeries: has(Permission.REQUEST) || has(Permission.REQUEST_TV),
      autoApproveMovies: has(Permission.AUTO_APPROVE) || has(Permission.AUTO_APPROVE_MOVIE),
      autoApproveSeries: has(Permission.AUTO_APPROVE) || has(Permission.AUTO_APPROVE_TV),
    };
  });
