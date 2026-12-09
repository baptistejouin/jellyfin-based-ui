import ArrowDownWideNarrow from '@lucide/solid/icons/arrow-down-wide-narrow';
import ArrowUpNarrowWide from '@lucide/solid/icons/arrow-up-narrow-wide';
import ChevronDown from '@lucide/solid/icons/chevron-down';
import Shuffle from '@lucide/solid/icons/shuffle';
import { For, Show } from 'solid-js';

import { LibrarySort, type SortOrder } from '@/domain/media';
import Button, { buttonClass } from '@/components/ui/Button';

const LABELS: Record<LibrarySort, string> = {
  name: 'Name',
  released: 'Release date',
  added: 'Date added',
  runtime: 'Runtime',
  random: 'Random',
};

export default function SortControl(props: {
  sort: LibrarySort;
  order: SortOrder;
  onSort: (sort: LibrarySort) => void;
  onToggleOrder: () => void;
  onShuffle: () => void;
}) {
  return (
    <div class="flex items-center gap-2">
      <div class="relative">
        <select
          aria-label="Sort by"
          class={[buttonClass(), 'appearance-none pr-9 [&>option]:bg-neutral-900']}
          value={props.sort}
          onChange={(e) => props.onSort(LibrarySort.parse(e.currentTarget.value))}
        >
          <For each={LibrarySort.options}>
            {(option) => <option value={option}>{LABELS[option]}</option>}
          </For>
        </select>
        <ChevronDown
          class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>
      <Show
        when={props.sort !== 'random'}
        fallback={
          <Button square aria-label="Shuffle again" title="Shuffle again" onClick={props.onShuffle}>
            <Shuffle class="size-4" aria-hidden="true" />
          </Button>
        }
      >
        <Button
          square
          aria-label={props.order === 'asc' ? 'Ascending' : 'Descending'}
          title={props.order === 'asc' ? 'Ascending' : 'Descending'}
          onClick={props.onToggleOrder}
        >
          <Show
            when={props.order === 'asc'}
            fallback={<ArrowDownWideNarrow class="size-4" aria-hidden="true" />}
          >
            <ArrowUpNarrowWide class="size-4" aria-hidden="true" />
          </Show>
        </Button>
      </Show>
    </div>
  );
}
