import { createMemo, createSignal, For, Show } from 'solid-js';

import type { RequestState, SeasonAvailability } from '@/domain/request';
import { SEASON_STATES } from '@/lib/request-state';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

const HELD_STATES = new Set<RequestState>(['processing', 'partial', 'available']);

function sameNumbers(a: number[], b: number[]) {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

export default function SeasonRequestDialog(props: {
  title: string;
  seasons: SeasonAvailability[];
  maxSeasons?: number;
  pending: boolean;
  error?: string;
  onSubmit: (seasons: number[]) => void;
  onCancel: () => void;
}) {
  const requestable = () =>
    props.seasons.filter((season) => season.state === 'requestable').map((season) => season.number);
  const selectable = createMemo(() => requestable().slice(0, props.maxSeasons), {
    equals: sameNumbers,
  });
  const [selected, setSelected] = createSignal(() => new Set(selectable()));
  const allSelected = () => selected().size === selectable().length;
  const canSelect = (number: number) =>
    selected().has(number) || props.maxSeasons === undefined || selected().size < props.maxSeasons;

  const toggle = (number: number) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(number)) next.delete(number);
      else next.add(number);
      return next;
    });

  const toggleAll = () => setSelected(allSelected() ? new Set<number>() : new Set(selectable()));

  const submitLabel = () => {
    const count = selected().size;
    if (props.pending) return 'Requesting…';
    return `Request ${count} ${count === 1 ? 'season' : 'seasons'}`;
  };

  return (
    <div class="w-[min(28rem,calc(100vw-2rem))] space-y-5 rounded-xl bg-neutral-900 p-6 ring-1 ring-white/10">
      <div class="flex items-baseline justify-between gap-4">
        <h2 class="text-lg font-semibold">Request {props.title}</h2>
        <button
          type="button"
          class="text-sm text-neutral-400 transition hover:text-white"
          onClick={toggleAll}
        >
          {allSelected() ? 'Select none' : 'Select all'}
        </button>
      </div>

      <ul class="max-h-[50vh] space-y-1 overflow-y-auto">
        <For each={props.seasons} keyed={(season) => season.number}>
          {(season) => (
            <li>
              <label
                class={[
                  'flex items-center gap-3 rounded-lg px-3 py-2',
                  season().state === 'requestable'
                    ? 'cursor-pointer hover:bg-white/5'
                    : 'text-neutral-500',
                ]}
              >
                <input
                  type="checkbox"
                  class="size-4 accent-white"
                  disabled={
                    season().state !== 'requestable' || !canSelect(season().number) || props.pending
                  }
                  checked={
                    season().state === 'requestable'
                      ? selected().has(season().number)
                      : HELD_STATES.has(season().state)
                  }
                  onChange={() => toggle(season().number)}
                />
                <span class="flex-1">
                  <span class="text-sm font-medium">{season().name}</span>
                  <Show when={season().episodeCount > 0}>
                    <span class="text-xs text-neutral-500">
                      {' '}
                      · {season().episodeCount} episodes
                    </span>
                  </Show>
                </span>
                <Show when={SEASON_STATES[season().state]}>
                  {(label) => <Badge>{label()}</Badge>}
                </Show>
              </label>
            </li>
          )}
        </For>
      </ul>

      <Show when={props.seasons.some((season) => season.state === 'partial')}>
        <p class="text-xs text-neutral-500">
          Partial seasons are already in your library. Their missing episodes can't be requested
          separately.
        </p>
      </Show>

      <Show when={props.maxSeasons !== undefined && props.maxSeasons < requestable().length}>
        <p class="text-xs text-neutral-500">
          You can request {props.maxSeasons} more {props.maxSeasons === 1 ? 'season' : 'seasons'}{' '}
          for now.
        </p>
      </Show>

      <Show when={props.error}>{(error) => <p class="text-sm text-red-400">{error()}</p>}</Show>

      <div class="flex justify-end gap-3">
        <Button onClick={() => props.onCancel()} disabled={props.pending}>
          Cancel
        </Button>
        <Button
          variant="primary"
          disabled={selected().size === 0 || props.pending}
          onClick={() => props.onSubmit([...selected()].sort((a, b) => a - b))}
        >
          {submitLabel()}
        </Button>
      </div>
    </div>
  );
}
