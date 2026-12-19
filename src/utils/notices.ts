import { createSignal } from 'solid-js';

export type Notice = { id: number; message: string };

const NOTICE_DURATION_MS = 4_000;

const [list, setList] = createSignal<Notice[]>([]);
const timers = new Map<number, ReturnType<typeof setTimeout>>();
let current: Notice[] = [];
let nextId = 0;

export const notices = list;

function publish(next: Notice[]) {
  current = next;
  setList(next);
}

function schedule(id: number) {
  clearTimeout(timers.get(id));
  timers.set(
    id,
    setTimeout(() => dismiss(id), NOTICE_DURATION_MS),
  );
}

export function notify(message: string) {
  const existing = current.find((notice) => notice.message === message);
  if (existing) {
    schedule(existing.id);
    return existing.id;
  }
  const notice = { id: ++nextId, message };
  publish([...current, notice]);
  schedule(notice.id);
  return notice.id;
}

export function dismiss(id: number) {
  clearTimeout(timers.get(id));
  timers.delete(id);
  if (!current.some((notice) => notice.id === id)) return;
  publish(current.filter((notice) => notice.id !== id));
}
