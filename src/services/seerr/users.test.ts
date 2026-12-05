// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ServiceError } from '@/domain/errors';
import { seerrRequest } from './client';
import { guard } from './errors';
import { SeerrAccount } from './schemas';
import { asSeerrUser } from './users';

vi.mock('@/services/jellyfin/server', () => ({
  verifyAccessToken: vi.fn(async (token: string) => {
    if (!token.startsWith('token-')) throw new ServiceError('unauthorized');
    return token.slice('token-'.length);
  }),
}));

type Route = { method: string; path: string; status: number; body?: unknown };

let routes: Route[];
let calls: { method: string; path: string; user: string | null }[];

beforeEach(() => {
  routes = [];
  calls = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      const path = new URL(url).pathname.replace('/api/v1', '');
      const method = init.method ?? 'GET';
      calls.push({ method, path, user: new Headers(init.headers).get('X-Api-User') });
      const index = routes.findIndex((route) => route.method === method && route.path === path);
      if (index === -1) return new Response(null, { status: 500 });
      const [route] = routes.splice(index, 1);
      return Response.json(route.body ?? {}, { status: route.status });
    }),
  );
});

afterEach(() => vi.unstubAllGlobals());

const me = (userId: number) => seerrRequest('/auth/me', SeerrAccount, { userId });

describe('asSeerrUser', () => {
  it('acts as the linked Seerr user and caches the link', async () => {
    routes.push(
      { method: 'GET', path: '/user/jellyfin/linked', status: 200, body: { id: 7 } },
      { method: 'GET', path: '/auth/me', status: 200, body: { permissions: 32 } },
      { method: 'GET', path: '/auth/me', status: 200, body: { permissions: 32 } },
    );

    const account = await asSeerrUser('token-linked', me);
    await asSeerrUser('token-linked', me);

    expect(account).toEqual({
      canRequestMovies: true,
      canRequestSeries: true,
      autoApproveMovies: false,
      autoApproveSeries: false,
    });
    expect(calls.filter((call) => call.path.startsWith('/user/'))).toHaveLength(1);
    expect(calls.filter((call) => call.path === '/auth/me').map((call) => call.user)).toEqual([
      '7',
      '7',
    ]);
  });

  it('imports the Jellyfin user on first use', async () => {
    routes.push(
      { method: 'GET', path: '/user/jellyfin/fresh', status: 404 },
      { method: 'POST', path: '/user/import-from-jellyfin', status: 201, body: [{ id: 9 }] },
      { method: 'GET', path: '/auth/me', status: 200, body: { permissions: 2 } },
    );

    const account = await asSeerrUser('token-fresh', me);

    expect(account.autoApproveSeries).toBe(true);
    expect(calls.at(-1)?.user).toBe('9');
  });

  it('looks the user up again when a concurrent import already created it', async () => {
    routes.push(
      { method: 'GET', path: '/user/jellyfin/raced', status: 404 },
      { method: 'POST', path: '/user/import-from-jellyfin', status: 201, body: [] },
      { method: 'GET', path: '/user/jellyfin/raced', status: 200, body: { id: 11 } },
      { method: 'GET', path: '/auth/me', status: 200, body: { permissions: 0 } },
    );

    await asSeerrUser('token-raced', me);

    expect(calls.at(-1)?.user).toBe('11');
  });

  it('relinks once when the cached Seerr user is rejected', async () => {
    routes.push(
      { method: 'GET', path: '/user/jellyfin/stale', status: 200, body: { id: 3 } },
      { method: 'GET', path: '/auth/me', status: 200, body: { permissions: 0 } },
    );
    await asSeerrUser('token-stale', me);

    routes.push(
      { method: 'GET', path: '/auth/me', status: 403 },
      { method: 'GET', path: '/user/jellyfin/stale', status: 200, body: { id: 4 } },
      { method: 'GET', path: '/auth/me', status: 200, body: { permissions: 0 } },
    );
    await asSeerrUser('token-stale', me);

    expect(calls.at(-1)?.user).toBe('4');
  });

  it('rejects an invalid Jellyfin token without calling Seerr', async () => {
    await expect(guard(() => asSeerrUser('nope', me))).rejects.toMatchObject({
      code: 'unauthorized',
    });
    expect(calls).toHaveLength(0);
  });

  it('reports Seerr failures as requests-unavailable', async () => {
    routes.push({ method: 'GET', path: '/user/jellyfin/down', status: 503 });
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(guard(() => asSeerrUser('token-down', me))).rejects.toMatchObject({
      code: 'requests-unavailable',
    });
  });
});
