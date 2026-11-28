import { Title } from '@solidjs/meta';
import { useNavigate } from '@solidjs/router';
import { getAuthenticationApi } from '@jellyfin/sdk/lib/utils/api';
import axios from 'axios';
import { createEffect, createMemo, createSignal, onSettled, Show, useContext } from 'solid-js';

import { SessionContext } from '../lib/session';

const QUICK_CONNECT_POLL_MS = 3000;

function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) return 'Wrong username or password.';
    if (!error.response) return "Can't reach the Jellyfin server.";
  }
  return 'Something went wrong. Please try again.';
}

export default function Login() {
  const session = useContext(SessionContext);
  const navigate = useNavigate();

  createEffect(
    () => session.isAuthenticated(),
    (authenticated) => {
      if (authenticated) navigate('/', { replace: true });
    },
  );

  const [username, setUsername] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [pending, setPending] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [quickConnectCode, setQuickConnectCode] = createSignal<string | null>(null);

  const quickConnectEnabled = createMemo(async () => {
    try {
      const { data } = await getAuthenticationApi(session.api()).getQuickConnectEnabled();
      return data;
    } catch {
      return false;
    }
  });

  let pollTimer: ReturnType<typeof setInterval> | undefined;
  const stopQuickConnect = () => {
    clearInterval(pollTimer);
    pollTimer = undefined;
    setQuickConnectCode(null);
  };
  onSettled(() => stopQuickConnect);

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const { data } = await getAuthenticationApi(session.api()).authenticateUserByName({
        authenticateUserByName: { Username: username(), Pw: password() },
      });
      session.signIn(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  const startQuickConnect = async () => {
    setError(null);
    const auth = getAuthenticationApi(session.api());
    try {
      const { data } = await auth.initiateQuickConnect();
      const secret = data.Secret;
      if (!secret || !data.Code) throw new Error('Missing Quick Connect code');
      setQuickConnectCode(data.Code);

      pollTimer = setInterval(async () => {
        try {
          const { data: state } = await auth.getQuickConnectState({ secret });
          if (!state.Authenticated) return;
          stopQuickConnect();
          const { data: result } = await auth.authenticateWithQuickConnect({
            quickConnectDto: { Secret: secret },
          });
          session.signIn(result);
        } catch (err) {
          stopQuickConnect();
          setError(errorMessage(err));
        }
      }, QUICK_CONNECT_POLL_MS);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <main class="grid min-h-screen place-items-center px-4">
      <Title>Sign in · Jellyfin</Title>
      <div class="w-full max-w-sm">
        <h1 class="mb-8 text-center text-3xl font-semibold tracking-tight">Jellyfin</h1>

        <Show
          when={quickConnectCode()}
          fallback={
            <form class="space-y-4" onSubmit={submit}>
              <label class="block space-y-1.5">
                <span class="text-sm text-neutral-400">Username</span>
                <input
                  class="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2.5 outline-none focus:border-neutral-500"
                  name="username"
                  autocomplete="username"
                  required
                  value={username()}
                  onInput={(e) => setUsername(e.currentTarget.value)}
                />
              </label>
              <label class="block space-y-1.5">
                <span class="text-sm text-neutral-400">Password</span>
                <input
                  class="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2.5 outline-none focus:border-neutral-500"
                  name="password"
                  type="password"
                  autocomplete="current-password"
                  value={password()}
                  onInput={(e) => setPassword(e.currentTarget.value)}
                />
              </label>
              <button
                class="w-full rounded-lg bg-white py-2.5 font-medium text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-50"
                type="submit"
                disabled={pending()}
              >
                {pending() ? 'Signing in…' : 'Sign in'}
              </button>
              <Show when={quickConnectEnabled()}>
                <button
                  class="w-full rounded-lg border border-neutral-800 py-2.5 text-neutral-300 transition hover:border-neutral-600"
                  type="button"
                  onClick={startQuickConnect}
                >
                  Use Quick Connect
                </button>
              </Show>
            </form>
          }
        >
          {(code) => (
            <div class="space-y-6 text-center">
              <p class="text-neutral-400">
                Enter this code in Quick Connect on a device where you're signed in.
              </p>
              <p class="font-mono text-4xl tracking-[0.3em]">{code()}</p>
              <p class="text-sm text-neutral-500">Waiting for approval…</p>
              <button
                class="text-sm text-neutral-400 underline-offset-4 hover:underline"
                type="button"
                onClick={stopQuickConnect}
              >
                Back to password sign in
              </button>
            </div>
          )}
        </Show>

        <Show when={error()}>
          {(message) => <p class="mt-4 text-center text-sm text-red-400">{message()}</p>}
        </Show>
      </div>
    </main>
  );
}
