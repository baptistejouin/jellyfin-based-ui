import { Title } from '@solidjs/meta';
import { Loading } from 'solid-js';

import { SessionProvider } from './lib/session';
import { Router } from './router';
import './App.css';

export default function App() {
  return (
    <SessionProvider>
      <Router>
        {(props) => (
          <>
            <Title>Jellyfin</Title>
            <Loading fallback={<main />}>{props.children}</Loading>
          </>
        )}
      </Router>
    </SessionProvider>
  );
}
