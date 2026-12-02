import { useNavigate } from '@solidjs/router';
import { createEffect, Show, useContext, type ParentProps } from 'solid-js';

import { SessionContext } from '../lib/session';

export default function RequireAuth(props: ParentProps) {
  const session = useContext(SessionContext);
  const navigate = useNavigate();

  createEffect(
    () => session.isAuthenticated(),
    (authenticated) => {
      if (!authenticated) navigate('/login', { replace: true });
    },
  );

  return <Show when={session.isAuthenticated()}>{props.children}</Show>;
}
