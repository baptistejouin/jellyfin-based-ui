import { Title } from '@solidjs/meta';
import { Loading } from 'solid-js';

import RouteProgress from './components/layout/RouteProgress';
import { SessionProvider } from './lib/session';
import { Router } from './router';
import './App.css';

export default function App() {
  return (
    <Router>
      {(props) => (
        <SessionProvider>
          <Title>Jellyfin</Title>
          <RouteProgress />
          <Loading fallback={<main />}>{props.children}</Loading>
        </SessionProvider>
      )}
    </Router>
  );
}
