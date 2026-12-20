import { env } from 'virtual:solid-env/server';
import { z } from 'zod';

import { ServiceError } from '@/domain/errors';
import { TIMEOUT_MS } from './constants';

const AccessToken = z.string().regex(/^[A-Za-z0-9-]{16,128}$/);
const CurrentUser = z.object({ Id: z.string().min(1) });

export async function verifyAccessToken(token: unknown): Promise<string> {
  const parsed = AccessToken.safeParse(token);
  if (!parsed.success) throw new ServiceError('unauthorized');

  const base = env.JELLYFIN_INTERNAL_URL.replace(/\/$/, '');
  let response: Response;
  try {
    response = await fetch(`${base}/Users/Me`, {
      headers: { Authorization: `MediaBrowser Token="${parsed.data}"` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (cause) {
    throw new ServiceError('unreachable', { cause });
  }

  if (response.status === 401 || response.status === 403) throw new ServiceError('unauthorized');
  if (!response.ok) throw new ServiceError('unknown');
  return CurrentUser.parse(await response.json()).Id;
}
