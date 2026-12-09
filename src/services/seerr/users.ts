import { verifyAccessToken } from '@/services/jellyfin/server';
import { seerrRequest } from './client';
import { isSeerrStatus } from './errors';
import { SeerrUserId, SeerrUserIds } from './schemas';

const linkedUsers = new Map<string, Promise<number>>();

async function findUser(jellyfinUserId: string): Promise<number | undefined> {
  try {
    return await seerrRequest(`/user/jellyfin/${encodeURIComponent(jellyfinUserId)}`, SeerrUserId);
  } catch (error) {
    if (isSeerrStatus(error, 404)) return undefined;
    throw error;
  }
}

async function linkUser(jellyfinUserId: string): Promise<number> {
  const existing = await findUser(jellyfinUserId);
  if (existing !== undefined) return existing;

  const [imported] = await seerrRequest('/user/import-from-jellyfin', SeerrUserIds, {
    method: 'POST',
    body: { jellyfinUserIds: [jellyfinUserId] },
  });
  if (imported !== undefined) return imported;

  const concurrent = await findUser(jellyfinUserId);
  if (concurrent === undefined) throw new Error(`Seerr did not import user ${jellyfinUserId}`);
  return concurrent;
}

function seerrUserId(jellyfinUserId: string): Promise<number> {
  const cached = linkedUsers.get(jellyfinUserId);
  if (cached) return cached;

  const pending = linkUser(jellyfinUserId);
  linkedUsers.set(jellyfinUserId, pending);
  pending.catch(() => {
    if (linkedUsers.get(jellyfinUserId) === pending) linkedUsers.delete(jellyfinUserId);
  });
  return pending;
}

export async function asSeerrUser<T>(
  token: unknown,
  run: (userId: number) => Promise<T>,
): Promise<T> {
  const jellyfinUserId = await verifyAccessToken(token);
  const userId = await seerrUserId(jellyfinUserId);
  try {
    return await run(userId);
  } catch (error) {
    if (!isSeerrStatus(error, 403)) throw error;
    linkedUsers.delete(jellyfinUserId);
    const relinked = await seerrUserId(jellyfinUserId);
    if (relinked === userId) throw error;
    return run(relinked);
  }
}
