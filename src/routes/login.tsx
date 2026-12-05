import { Title } from '@solidjs/meta';
import { useNavigate } from '@solidjs/router';
import { createEffect, createMemo, createSignal, onSettled, Show, useContext } from 'solid-js';

import {
  completeQuickConnect,
  isQuickConnectEnabled,
  signInWithPassword,
  startQuickConnect as requestQuickConnect,
} from '@/lib/auth';
import { errorMessage } from '@/lib/errors';
import { SessionContext } from '@/lib/session';
import Button from '@/components/ui/Button';

const QUICK_CONNECT_POLL_MS = 3000;

const inputClass =
  'w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2.5 outline-none focus:border-neutral-500';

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

  const quickConnectEnabled = createMemo(() => isQuickConnectEnabled());

  let pollTimer: ReturnType<typeof setTimeout> | undefined;
  let attempt = 0;
  const cancelPolling = () => {
    attempt++;
    clearTimeout(pollTimer);
    pollTimer = undefined;
  };
  const stopQuickConnect = () => {
    cancelPolling();
    setQuickConnectCode(null);
  };
  onSettled(() => cancelPolling);

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      session.signIn(await signInWithPassword(username(), password()));
    } catch (err) {
      setError(errorMessage(err));
      setPending(false);
    }
  };

  const startQuickConnect = async () => {
    cancelPolling();
    const current = attempt;
    setError(null);
    try {
      const { code, secret } = await requestQuickConnect();
      if (current !== attempt) return;
      setQuickConnectCode(code);

      const poll = async () => {
        try {
          const result = await completeQuickConnect(secret);
          if (current !== attempt) return;
          if (!result) {
            pollTimer = setTimeout(poll, QUICK_CONNECT_POLL_MS);
            return;
          }
          stopQuickConnect();
          session.signIn(result);
        } catch (err) {
          if (current !== attempt) return;
          stopQuickConnect();
          setError(errorMessage(err));
        }
      };
      pollTimer = setTimeout(poll, QUICK_CONNECT_POLL_MS);
    } catch (err) {
      if (current === attempt) setError(errorMessage(err));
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
                  class={inputClass}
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
                  class={inputClass}
                  name="password"
                  type="password"
                  autocomplete="current-password"
                  value={password()}
                  onInput={(e) => setPassword(e.currentTarget.value)}
                />
              </label>
              <Button variant="primary" class="w-full" type="submit" disabled={pending()}>
                {pending() ? 'Signing in…' : 'Sign in'}
              </Button>
              <Show when={quickConnectEnabled()}>
                <Button class="w-full" onClick={startQuickConnect}>
                  Use Quick Connect
                </Button>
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
