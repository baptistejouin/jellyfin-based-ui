import { createSignal, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

export type TabItem = { id: string; label: string; content: () => JSX.Element };

export default function Tabs(props: { label: string; tabs: (TabItem | false | undefined)[] }) {
  const tabs = () => props.tabs.filter((tab): tab is TabItem => Boolean(tab));
  const [selectedId, setSelectedId] = createSignal<string>();
  const selected = () => tabs().find((tab) => tab.id === selectedId()) ?? tabs()[0];

  return (
    <Show when={selected()}>
      {(current) => (
        <section class="space-y-5">
          <div
            role="tablist"
            aria-label={props.label}
            class="no-scrollbar flex gap-6 overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_var(--color-neutral-900)]"
          >
            <For each={tabs()} keyed={(tab) => tab.id}>
              {(tab) => (
                <button
                  type="button"
                  role="tab"
                  id={`tab-${tab().id}`}
                  aria-controls={`panel-${tab().id}`}
                  aria-selected={tab().id === current().id ? 'true' : 'false'}
                  class={[
                    'shrink-0 border-b-2 border-transparent pb-2',
                    'text-xl font-semibold tracking-tight text-neutral-500 transition hover:text-neutral-300',
                    'aria-selected:border-white aria-selected:text-white',
                  ]}
                  onClick={() => setSelectedId(tab().id)}
                >
                  {tab().label}
                </button>
              )}
            </For>
          </div>
          <div class="grid">
            <For each={tabs()} keyed={(tab) => tab.id}>
              {(tab) => (
                <div
                  role="tabpanel"
                  id={`panel-${tab().id}`}
                  aria-labelledby={`tab-${tab().id}`}
                  inert={tab().id !== current().id}
                  class={['[grid-area:1/1]', { invisible: tab().id !== current().id }]}
                >
                  {tab().content()}
                </div>
              )}
            </For>
          </div>
        </section>
      )}
    </Show>
  );
}
