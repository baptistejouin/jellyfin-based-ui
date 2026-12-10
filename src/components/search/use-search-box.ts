import { useNavigate } from '@solidjs/router';
import { createSignal, onSettled } from 'solid-js';

const DEBOUNCE_MS = 250;

export function useSearchBox(elements: {
  root: () => HTMLElement | undefined;
  field: () => HTMLInputElement | undefined;
  panel: () => HTMLElement | undefined;
}) {
  const navigate = useNavigate();
  const [input, setInput] = createSignal('');
  const [term, setTerm] = createSignal('');
  const [focused, setFocused] = createSignal(false);
  const [dismissed, setDismissed] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const open = () => focused() && term() !== '' && !dismissed();
  const items = () =>
    Array.from(elements.panel()?.querySelectorAll<HTMLElement>('a[href], button') ?? []);

  onSettled(() => () => clearTimeout(timer));

  const close = () => {
    setFocused(false);
    elements.field()?.blur();
  };

  const updateInput = (value: string) => {
    setInput(value);
    setDismissed(false);
    clearTimeout(timer);
    timer = setTimeout(() => setTerm(value.trim()), DEBOUNCE_MS);
  };

  const clear = () => {
    clearTimeout(timer);
    setInput('');
    setTerm('');
    elements.field()?.focus();
  };

  const moveFocus = (step: 1 | -1) => {
    const all = items();
    const index = all.findIndex((item) => item === document.activeElement);
    const next = index + step;
    if (next < 0) elements.field()?.focus();
    else all[Math.min(next, all.length - 1)]?.focus();
  };

  const seeAll = () => {
    const q = input().trim();
    if (!q) return;
    close();
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const inField = event.target === elements.field();
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setDismissed(false);
      moveFocus(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter' && inField) {
      event.preventDefault();
      seeAll();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      if (inField && !open()) return close();
      setDismissed(true);
      elements.field()?.focus();
    }
  };

  const onFocusIn = () => setFocused(true);

  const onFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !elements.root()?.contains(next)) setFocused(false);
  };

  return {
    input,
    term,
    focused,
    open,
    updateInput,
    clear,
    close,
    seeAll,
    onKeyDown,
    onFocusIn,
    onFocusOut,
  };
}
