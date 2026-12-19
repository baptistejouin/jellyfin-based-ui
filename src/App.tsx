import { Title } from '@solidjs/meta';
import { revalidate } from '@solidjs/router';
import { Errored, Loading } from 'solid-js';

import PageError from './components/layout/PageError';
import RouteProgress from './components/layout/RouteProgress';
import Notices from './components/ui/Notices';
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
          <Errored
            fallback={(error, reset) => (
              <PageError
                error={error()}
                onRetry={() => {
                  revalidate();
                  reset();
                }}
              />
            )}
          >
            <Loading fallback={<main />}>{props.children}</Loading>
          </Errored>
          <Notices />
        </SessionProvider>
      )}
    </Router>
  );
}
