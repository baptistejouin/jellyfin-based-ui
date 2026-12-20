import { env } from 'virtual:solid-env/server';
import type { z } from 'zod';

import { SeerrHttpError } from './errors';
import { TIMEOUT_MS } from './constants';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  userId?: number;
};

export async function seerrRequest<S extends z.ZodType>(
  path: string,
  schema: S,
  options: RequestOptions = {},
): Promise<z.output<S>> {
  const headers = new Headers({ Accept: 'application/json', 'X-Api-Key': env.SEERR_API_KEY });
  if (options.userId !== undefined) headers.set('X-Api-User', String(options.userId));
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');

  const response = await fetch(`${env.SEERR_INTERNAL_URL.replace(/\/$/, '')}/api/v1${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) throw new SeerrHttpError(response.status, path);
  return schema.parse(await response.json());
}
