import { Title } from '@solidjs/meta';
import { useContext } from 'solid-js';

import { SessionContext } from '../../lib/session';

export default function Home() {
  const session = useContext(SessionContext);

  return (
    <main class="mx-auto max-w-screen-2xl px-4 py-10 sm:px-6">
      <Title>Home · Jellyfin</Title>
      <h1 class="text-3xl font-semibold tracking-tight">Welcome, {session.user()?.Name}</h1>
    </main>
  );
}
