import { revalidate } from '@solidjs/router';
import { Errored, Loading, type ParentProps } from 'solid-js';

import NavBar, { TabBar } from '@/components/layout/NavBar';
import PageError from '@/components/layout/PageError';
import RequireAuth from '@/components/layout/RequireAuth';
import { useRevalidateOnFocus } from '@/utils/revalidate-on-focus';

export default function AppLayout(props: ParentProps) {
  useRevalidateOnFocus();

  return (
    <RequireAuth>
      <div class="min-h-screen overflow-x-clip pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-16">
        <NavBar />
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
        <TabBar />
      </div>
    </RequireAuth>
  );
}
