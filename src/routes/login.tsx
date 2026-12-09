import { Title } from '@solidjs/meta';
import { useNavigate } from '@solidjs/router';
import { createEffect, createMemo, createSignal, onSettled, Show, useContext } from 'solid-js';

import Button from '@/components/ui/Button';
import type { Session } from '@/domain/session';
import {
  completeQuickConnect,
  isQuickConnectEnabled,
  signInWithPassword,
  startQuickConnect,
} from '@/lib/auth';
import { errorMessage } from '@/lib/errors';
import { SessionContext } from '@/lib/session';

const QUICK_CONNECT_POLL_MS = 3000;

const inputClass =
  'w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2.5 outline-none focus:border-neutral-500';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function PasswordForm(props: {
  quickConnect: boolean;
  onSignedIn: (session: Session) => void;
  onError: (error: unknown) => void;
  onQuickConnect: () => void;
}) {
  const [pending, setPending] = createSignal(false);

  const submit = async (event: SubmitEvent & { currentTarget: HTMLFormElement }) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      props.onSignedIn(
        await signInWithPassword(String(form.get('username')), String(form.get('password'))),
      );
    } catch (error) {
      props.onError(error);
      setPending(false);
    }
  };

  return (
    <form class="space-y-4" onSubmit={submit}>
      <label class="block space-y-1.5">
        <span class="text-sm text-neutral-400">Username</span>
        <input class={inputClass} name="username" autocomplete="username" required />
      </label>
      <label class="block space-y-1.5">
        <span class="text-sm text-neutral-400">Password</span>
        <input class={inputClass} name="password" type="password" autocomplete="current-password" />
      </label>
      <Button variant="primary" class="w-full" type="submit" disabled={pending()}>
        {pending() ? 'Signing in…' : 'Sign in'}
      </Button>
      <Show when={props.quickConnect}>
        <Button class="w-full" onClick={() => props.onQuickConnect()}>
          Use Quick Connect
        </Button>
      </Show>
    </form>
  );
}

function QuickConnect(props: {
  onSignedIn: (session: Session) => void;
  onError: (error: unknown) => void;
  onCancel: () => void;
}) {
  const [code, setCode] = createSignal<string>();

  onSettled(() => {
    let stopped = false;
    const run = async () => {
      const { code, secret } = await startQuickConnect();
      if (stopped) return;
      setCode(code);
      while (!stopped) {
        await sleep(QUICK_CONNECT_POLL_MS);
        const session = stopped ? null : await completeQuickConnect(secret);
        if (session && !stopped) return props.onSignedIn(session);
      }
    };
    run().catch((error) => {
      if (!stopped) props.onError(error);
    });
    return () => {
      stopped = true;
    };
  });

  return (
    <div class="space-y-6 text-center">
      <p class="text-neutral-400">
        Enter this code in Quick Connect on a device where you're signed in.
      </p>
      <p class="font-mono text-4xl tracking-[0.3em]">{code() ?? '······'}</p>
      <p class="text-sm text-neutral-500">
        {code() ? 'Waiting for approval…' : 'Requesting a code…'}
      </p>
      <button
        class="text-sm text-neutral-400 underline-offset-4 hover:underline"
        type="button"
        onClick={() => props.onCancel()}
      >
        Back to password sign in
      </button>
    </div>
  );
}

export default function Login() {
  const session = useContext(SessionContext);
  const navigate = useNavigate();
  const [mode, setMode] = createSignal<'password' | 'quick-connect'>('password');
  const [error, setError] = createSignal<string>();
  const quickConnectEnabled = createMemo(() => isQuickConnectEnabled());

  createEffect(
    () => session.isAuthenticated(),
    (authenticated) => {
      if (authenticated) navigate('/', { replace: true });
    },
  );

  const switchTo = (next: 'password' | 'quick-connect') => {
    setError(undefined);
    setMode(next);
  };

  const fail = (cause: unknown) => {
    setError(errorMessage(cause));
    setMode('password');
  };

  return (
    <main class="grid min-h-screen place-items-center px-4">
      <Title>Sign in · Jellyfin</Title>
      <div class="w-full max-w-sm">
        <h1 class="mb-8 text-center text-3xl font-semibold tracking-tight">Jellyfin</h1>

        <Show
          when={mode() === 'quick-connect'}
          fallback={
            <PasswordForm
              quickConnect={quickConnectEnabled()}
              onSignedIn={session.signIn}
              onError={fail}
              onQuickConnect={() => switchTo('quick-connect')}
            />
          }
        >
          <QuickConnect
            onSignedIn={session.signIn}
            onError={fail}
            onCancel={() => switchTo('password')}
          />
        </Show>

        <Show when={error()}>
          {(message) => <p class="mt-4 text-center text-sm text-red-400">{message()}</p>}
        </Show>
      </div>
    </main>
  );
}
