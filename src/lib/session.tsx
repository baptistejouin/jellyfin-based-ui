import type { Api } from '@jellyfin/sdk';
import type { AuthenticationResult, UserDto } from '@jellyfin/sdk/lib/generated-client/models';
import { getSessionApi, getUserApi } from '@jellyfin/sdk/lib/utils/api';
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  type ParentProps,
} from 'solid-js';

import { createApi, onUnauthorized } from './jellyfin';

const STORAGE_KEY = 'jr.session';

type StoredSession = {
  accessToken: string;
  userId: string;
};

type SessionContextValue = {
  /** True when a token is stored (the user may still need to be loaded). */
  isAuthenticated: () => boolean;
  /** SDK instance, authenticated when signed in. */
  api: () => Api;
  /** The signed-in user. Async: read under <Loading>. */
  user: () => UserDto | null;
  isAdmin: () => boolean;
  signIn: (result: AuthenticationResult) => void;
  signOut: () => void;
};

export const SessionContext = createContext<SessionContextValue>();

function readStored(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    return parsed.accessToken && parsed.userId
      ? { accessToken: parsed.accessToken, userId: parsed.userId }
      : null;
  } catch {
    return null;
  }
}

function writeStored(session: StoredSession | null) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable (private mode): the session lasts for this tab only.
  }
}

export function SessionProvider(props: ParentProps) {
  const [session, setSession] = createSignal<StoredSession | null>(readStored());

  const api = createMemo(() => createApi(session()?.accessToken));

  const user = createMemo(async () => {
    if (!session()) return null;
    try {
      const { data } = await getUserApi(api()).getCurrentUser();
      return data;
    } catch {
      // 401s are handled by onUnauthorized; other failures show as signed out.
      return null;
    }
  });

  createEffect(
    () => session(),
    (value) => writeStored(value),
  );

  const signOut = () => {
    const current = api();
    if (session()) void getSessionApi(current).reportSessionEnded().catch(() => {});
    setSession(null);
  };

  onSettled(() => onUnauthorized(() => setSession(null)));

  const value: SessionContextValue = {
    isAuthenticated: () => session() !== null,
    api,
    user,
    isAdmin: () => user()?.Policy?.IsAdministrator === true,
    signIn: (result) => {
      if (!result.AccessToken || !result.User?.Id) {
        throw new Error('Jellyfin returned an incomplete authentication result');
      }
      setSession({ accessToken: result.AccessToken, userId: result.User.Id });
    },
    signOut,
  };

  return <SessionContext value={value}>{props.children}</SessionContext>;
}
