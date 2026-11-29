import type { JSX } from '@solidjs/web';
import { omit } from 'solid-js';

const BASE = [
  'inline-flex shrink-0 items-center justify-center gap-2',
  'rounded-lg font-semibold transition outline-none',
  'focus-visible:ring-2 focus-visible:ring-white',
  'disabled:opacity-50',
  'aria-pressed:bg-white aria-pressed:text-neutral-950',
];

const VARIANTS = {
  primary: 'bg-white text-neutral-950 hover:bg-neutral-200',
  secondary: 'bg-white/15 text-white hover:bg-white/25',
};

const SIZES = {
  sm: { normal: 'h-8 px-3 text-xs', square: 'size-8' },
  md: { normal: 'h-10 px-4 text-sm', square: 'size-10' },
  lg: { normal: 'h-12 px-6', square: 'size-12' },
};

export type ButtonStyle = {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  square?: boolean;
};

export function buttonClass({ variant = 'secondary', size = 'md', square }: ButtonStyle = {}) {
  const { normal, square: squareClass } = SIZES[size];
  return [...BASE, VARIANTS[variant], square ? squareClass : normal].join(' ');
}

export default function Button(props: JSX.ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyle) {
  const rest = omit(props, 'variant', 'size', 'square', 'class');
  return <button type="button" {...rest} class={[buttonClass(props), props.class]} />;
}

export function LinkButton(props: JSX.AnchorHTMLAttributes<HTMLAnchorElement> & ButtonStyle) {
  const rest = omit(props, 'variant', 'size', 'square', 'class');
  return <a {...rest} class={[buttonClass(props), props.class]} />;
}
