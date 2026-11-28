import { useNavigate } from '@solidjs/router';
import { createEffect, Loading, Show, useContext, type ParentProps } from 'solid-js';

import NavBar, { TabBar } from '../components/NavBar';
import { useRevalidateOnFocus } from '../lib/revalidate-on-focus';
import { SessionContext } from '../lib/session';

export default function AppLayout(props: ParentProps) {
  const session = useContext(SessionContext);
  const navigate = useNavigate();
  useRevalidateOnFocus();

  createEffect(
    () => session.isAuthenticated(),
    (authenticated) => {
      if (!authenticated) navigate('/login', { replace: true });
    },
  );

  return (
    <Show when={session.isAuthenticated()}>
      <div class="min-h-screen overflow-x-clip pb-[calc(3.5rem+env(safe-area-inset-bottom))] sm:pb-0">
        <NavBar />
        <Loading fallback={<main />}>{props.children}</Loading>
        <TabBar />
      </div>
    </Show>
  );
}
