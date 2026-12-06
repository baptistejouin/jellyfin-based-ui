import SearchIcon from '@lucide/solid/icons/search';
import { createSignal } from 'solid-js';

export default function SearchField(props: {
  value: string;
  label: string;
  onSearch: (query: string) => void;
  class?: string;
}) {
  const [query, setQuery] = createSignal(() => props.value);

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    props.onSearch(query().trim());
  };

  return (
    <form class={['relative', props.class]} role="search" onSubmit={submit}>
      <SearchIcon
        class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400"
        aria-hidden="true"
      />
      <input
        type="search"
        placeholder={props.label}
        aria-label={props.label}
        class={[
          'w-full rounded-lg border border-white/10 bg-neutral-950/40 py-1.5 pr-3 pl-9',
          'text-sm transition outline-none placeholder:text-neutral-400',
          'focus:border-white/30 focus:bg-neutral-950/60',
        ]}
        value={query()}
        onInput={(e) => setQuery(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') e.currentTarget.blur();
        }}
      />
    </form>
  );
}
