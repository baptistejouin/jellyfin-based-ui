import { useNavigate } from '@solidjs/router';
import { createEffect, Loading, Show, useContext, type ParentProps } from 'solid-js';

import NavBar from '../components/NavBar';
import { SessionContext } from '../lib/session';

/** Layout for every signed-in page: auth guard + navigation bar. */
export default function AppLayout(props: ParentProps) {
  const session = useContext(SessionContext);
  const navigate = useNavigate();

  createEffect(
    () => session.isAuthenticated(),
    (authenticated) => {
      if (!authenticated) navigate('/login', { replace: true });
    },
  );

  return (
    <Show when={session.isAuthenticated()}>
      <div class="min-h-screen">
        <NavBar />
        <Loading fallback={<main />}>{props.children}</Loading>
      </div>
    </Show>
  );
}
