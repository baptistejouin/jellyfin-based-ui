import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  type ParentProps,
} from 'solid-js';
import { revalidate } from '@solidjs/router';
import { z } from 'zod';

import { Session } from '../domain/session';
import type { User } from '../domain/user';
import * as jellyfin from '../services/jellyfin';

const STORAGE_KEY = 'jr.session';

const SessionJson = z.codec(z.string(), Session, {
  decode: (json, payload) => {
    try {
      return JSON.parse(json);
    } catch {
      payload.issues.push({ code: 'invalid_format', format: 'json', input: json });
      return z.NEVER;
    }
  },
  encode: (session) => JSON.stringify(session),
});

function readStored(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (SessionJson.safeDecode(raw).data ?? null) : null;
  } catch {
    return null;
  }
}

function writeStored(session: Session | null) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, SessionJson.encode(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

type SessionContextValue = {
  isAuthenticated: () => boolean;
  user: () => User | null;
  signIn: (session: Session) => void;
  signOut: () => void;
};

export const SessionContext = createContext<SessionContextValue>();

export function SessionProvider(props: ParentProps) {
  const initial = readStored();
  jellyfin.setAccessToken(initial?.accessToken);
  const [session, setSession] = createSignal<Session | null>(initial);

  const update = (next: Session | null) => {
    jellyfin.setAccessToken(next?.accessToken);
    setSession(next);
  };

  const user = createMemo(async () => {
    if (!session()) return null;
    try {
      return await jellyfin.getCurrentUser();
    } catch {
      return null;
    }
  });

  createEffect(
    () => session(),
    (value) => writeStored(value),
  );

  onSettled(() => jellyfin.onUnauthorized(() => update(null)));

  const value: SessionContextValue = {
    isAuthenticated: () => session() !== null,
    user,
    signIn: (next) => {
      revalidate();
      update(next);
    },
    signOut: () => {
      if (session()) void jellyfin.reportSignOut();
      update(null);
    },
  };

  return <SessionContext value={value}>{props.children}</SessionContext>;
}
