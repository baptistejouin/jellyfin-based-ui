import type { JSX } from '@solidjs/web';
import { createSignal, Errored, Loading, onSettled, Repeat, Show } from 'solid-js';

import SectionError from '@/components/layout/SectionError';
import { whenVisible } from '@/utils/when-visible';

export type PagedGridProps = {
  pages: number;
  hasMore: boolean;
  onLoadMore: () => void;
  onRetry: (page: number) => void;
  onPageError?: (page: number) => void;
  placeholder: (page: number) => JSX.Element;
  children: (page: number) => JSX.Element;
};

function LoadMoreError(props: { error: unknown; onShow: () => () => void; onRetry: () => void }) {
  onSettled(() => props.onShow());

  return (
    <SectionError
      error={props.error}
      message="Couldn't load more."
      retryLabel="Retry"
      onRetry={props.onRetry}
      class="col-span-full justify-center py-4"
    />
  );
}

export default function PagedGrid(props: PagedGridProps) {
  const [failures, setFailures] = createSignal(0);

  const showFailure = (page: number) => {
    setFailures((count) => count + 1);
    props.onPageError?.(page);
    return () => setFailures((count) => count - 1);
  };

  return (
    <>
      <div class="poster-grid">
        <Repeat count={props.pages}>
          {(page) => (
            <Errored
              fallback={(error, reset) => (
                <LoadMoreError
                  error={error()}
                  onShow={() => showFailure(page)}
                  onRetry={() => {
                    props.onRetry(page);
                    reset();
                  }}
                />
              )}
            >
              <Loading fallback={props.placeholder(page)}>{props.children(page)}</Loading>
            </Errored>
          )}
        </Repeat>
      </div>
      <Show when={props.hasMore && failures() === 0}>
        <div ref={whenVisible(() => props.onLoadMore())} />
      </Show>
    </>
  );
}
