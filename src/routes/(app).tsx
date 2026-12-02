import { Loading, type ParentProps } from 'solid-js';

import NavBar, { TabBar } from '../components/NavBar';
import RequireAuth from '../components/RequireAuth';
import { useRevalidateOnFocus } from '../lib/revalidate-on-focus';

export default function AppLayout(props: ParentProps) {
  useRevalidateOnFocus();

  return (
    <RequireAuth>
      <div class="min-h-screen overflow-x-clip pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <NavBar />
        <Loading fallback={<main />}>{props.children}</Loading>
        <TabBar />
      </div>
    </RequireAuth>
  );
}
