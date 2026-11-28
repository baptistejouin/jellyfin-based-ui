import { getAuthenticationApi, getSessionApi } from '@jellyfin/sdk/lib/utils/api';

import { ServiceError } from '../../domain/errors';
import type { Session } from '../../domain/session';
import { getApi } from './client';
import { call } from './errors';
import { JellyfinSession } from './schemas';

export type QuickConnectRequest = { code: string; secret: string };

export async function signInWithPassword(username: string, password: string): Promise<Session> {
  try {
    return await call(async () => {
      const { data } = await getAuthenticationApi(getApi()).authenticateUserByName({
        authenticateUserByName: { Username: username, Pw: password },
      });
      return JellyfinSession.parse(data);
    });
  } catch (error) {
    if (error instanceof ServiceError && error.code === 'unauthorized') {
      throw new ServiceError('invalid-credentials', { cause: error });
    }
    throw error;
  }
}

export async function isQuickConnectEnabled(): Promise<boolean> {
  try {
    const { data } = await getAuthenticationApi(getApi()).getQuickConnectEnabled();
    return data;
  } catch {
    return false;
  }
}

export function startQuickConnect(): Promise<QuickConnectRequest> {
  return call(async () => {
    const { data } = await getAuthenticationApi(getApi()).initiateQuickConnect();
    if (!data.Code || !data.Secret) throw new Error('Incomplete Quick Connect response');
    return { code: data.Code, secret: data.Secret };
  });
}

export function completeQuickConnect(secret: string): Promise<Session | null> {
  return call(async () => {
    const auth = getAuthenticationApi(getApi());
    const { data: state } = await auth.getQuickConnectState({ secret });
    if (!state.Authenticated) return null;
    const { data } = await auth.authenticateWithQuickConnect({
      quickConnectDto: { Secret: secret },
    });
    return JellyfinSession.parse(data);
  });
}

export async function reportSignOut(): Promise<void> {
  await getSessionApi(getApi())
    .reportSessionEnded()
    .catch(() => {});
}
