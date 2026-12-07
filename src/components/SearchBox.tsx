import SearchIcon from '@lucide/solid/icons/search';
import X from '@lucide/solid/icons/x';
import { useNavigate } from '@solidjs/router';
import {
  createEffect,
  createMemo,
  createSignal,
  Errored,
  For,
  isPending,
  Loading,
  onSettled,
  Repeat,
  Show,
  type ParentProps,
} from 'solid-js';

import type { MediaItem } from '@/domain/media';
import { errorMessage, useReportError } from '@/lib/errors';
import { searchCatalog, searchLibrary } from '@/lib/queries';
import SearchResultRow from './SearchResultRow';

const LIBRARY_LIMIT = 5;
const CATALOG_LIMIT = 6;
const DEBOUNCE_MS = 250;
const LISTBOX_ID = 'search-results';

const notInLibrary = (items: MediaItem[]) => items.filter((item) => !item.request?.libraryId);

function Group(props: ParentProps<{ title: string }>) {
  return (
    <div class="space-y-1">
      <p class="px-2 pt-2 text-xs font-semibold tracking-widest text-neutral-500 uppercase">
        {props.title}
      </p>
      {props.children}
    </div>
  );
}

function RowsSkeleton(props: { count: number }) {
  return (
    <div class="space-y-1 px-2" aria-hidden="true">
      <Repeat count={props.count}>{() => <div class="skeleton h-12" />}</Repeat>
    </div>
  );
}

function Empty(props: { text: string }) {
  return <p class="px-2 py-1.5 text-sm text-neutral-500">{props.text}</p>;
}

function CatalogError(props: { error: unknown }) {
  useReportError('search', () => props.error);
  return <Empty text={errorMessage(props.error)} />;
}

function Results(props: { term: string }) {
  const library = createMemo(() => searchLibrary(props.term));
  const catalog = createMemo(() => searchCatalog(props.term, 1));

  return (
    <div class={['space-y-2 transition-opacity', { 'opacity-60': isPending(() => library()) }]}>
      <Group title="In your library">
        <Loading fallback={<RowsSkeleton count={2} />}>
          <Show when={library().length > 0} fallback={<Empty text="No matches in your library." />}>
            <For each={library().slice(0, LIBRARY_LIMIT)} keyed={(item) => item.id}>
              {(item) => <SearchResultRow item={item()} />}
            </For>
          </Show>
        </Loading>
      </Group>
      <Group title="Add to your library">
        <Errored fallback={(error) => <CatalogError error={error()} />}>
          <Loading fallback={<RowsSkeleton count={3} />}>
            <Show
              when={notInLibrary(catalog().items).length > 0}
              fallback={<Empty text="No other movies or shows found." />}
            >
              <For
                each={notInLibrary(catalog().items).slice(0, CATALOG_LIMIT)}
                keyed={(item) => `${item.kind}-${item.id}`}
              >
                {(item) => <SearchResultRow item={item()} />}
              </For>
            </Show>
          </Loading>
        </Errored>
      </Group>
    </div>
  );
}

export default function SearchBox(props: { class?: string }) {
  const navigate = useNavigate();
  const [input, setInput] = createSignal('');
  const [term, setTerm] = createSignal('');
  const [focused, setFocused] = createSignal(false);
  const [active, setActive] = createSignal(-1);
  let root: HTMLDivElement | undefined;
  let field: HTMLInputElement | undefined;
  let listbox: HTMLDivElement | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const open = () => focused() && term() !== '';
  const options = () => Array.from(listbox?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);

  createEffect(
    () => active(),
    (index) => {
      options().forEach((option, i) => {
        option.toggleAttribute('data-active', i === index);
        if (i === index) option.scrollIntoView({ block: 'nearest' });
      });
    },
  );

  onSettled(() => () => clearTimeout(timer));

  const close = () => {
    setFocused(false);
    setActive(-1);
    field?.blur();
  };

  const updateInput = (value: string) => {
    setInput(value);
    setActive(-1);
    clearTimeout(timer);
    timer = setTimeout(() => setTerm(value.trim()), DEBOUNCE_MS);
  };

  const clear = () => {
    clearTimeout(timer);
    setInput('');
    setTerm('');
    setActive(-1);
    field?.focus();
  };

  const seeAll = () => {
    const q = input().trim();
    if (!q) return;
    close();
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const count = options().length;
    if (event.key === 'ArrowDown' && count > 0) {
      event.preventDefault();
      setActive((index) => (index + 1) % count);
    } else if (event.key === 'ArrowUp' && count > 0) {
      event.preventDefault();
      setActive((index) => (index <= 0 ? count - 1 : index - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const option = options()[active()];
      if (option) option.click();
      else seeAll();
    } else if (event.key === 'Escape') {
      close();
    }
  };

  const onFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !root?.contains(next)) setFocused(false);
  };

  return (
    <div
      ref={root}
      data-open={focused() ? '' : undefined}
      onFocusIn={() => setFocused(true)}
      onFocusOut={onFocusOut}
      class={[
        'relative',
        'max-md:data-open:fixed max-md:data-open:inset-0 max-md:data-open:flex max-md:data-open:flex-col',
        'max-md:data-open:bg-neutral-950 max-md:data-open:px-4 max-md:data-open:pt-3',
        props.class,
      ]}
    >
      <div class="flex items-center gap-3">
        <div class="relative flex-1">
          <SearchIcon
            class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-300"
            aria-hidden="true"
          />
          <input
            ref={field}
            type="search"
            role="combobox"
            autocomplete="off"
            placeholder="Search movies and shows"
            aria-label="Search movies and shows"
            aria-expanded={open() ? 'true' : 'false'}
            aria-controls={LISTBOX_ID}
            class={[
              'h-10 w-full rounded-lg bg-white/15 pr-10 pl-10 text-sm text-white',
              '[&::-webkit-search-cancel-button]:appearance-none',
              'transition outline-none placeholder:text-neutral-300',
              'hover:bg-white/25 focus:bg-white/25 focus:ring-2 focus:ring-white',
            ]}
            value={input()}
            onInput={(e) => updateInput(e.currentTarget.value)}
            onKeyDown={onKeyDown}
          />
          <Show when={input()}>
            <button
              type="button"
              aria-label="Clear search"
              class="absolute top-1/2 right-2.5 grid size-6 -translate-y-1/2 place-items-center rounded-full text-neutral-300 transition hover:text-white"
              onMouseDown={(e) => e.preventDefault()}
              onClick={clear}
            >
              <X class="size-4" aria-hidden="true" />
            </button>
          </Show>
        </div>
        <Show when={focused()}>
          <button
            type="button"
            class="text-sm font-semibold text-neutral-300 transition hover:text-white md:hidden"
            onClick={close}
          >
            Cancel
          </button>
        </Show>
      </div>

      <Show when={open()}>
        <div
          ref={listbox}
          id={LISTBOX_ID}
          role="listbox"
          aria-label="Search results"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest('a')) close();
          }}
          class={[
            'overflow-y-auto overscroll-contain p-2 [text-shadow:none]',
            'max-md:mt-3 max-md:flex-1',
            'md:absolute md:top-full md:right-0 md:mt-2 md:max-h-[70vh] md:w-[26rem]',
            'md:rounded-lg md:border md:border-neutral-800 md:bg-neutral-900 md:shadow-xl',
          ]}
        >
          <Results term={term()} />
          <button
            type="button"
            class="mt-2 flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm text-neutral-300 transition hover:bg-white/10 hover:text-white"
            onClick={seeAll}
          >
            See all results
            <kbd class="text-xs text-neutral-500">↵</kbd>
          </button>
        </div>
      </Show>
    </div>
  );
}
