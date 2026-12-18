import { createEffect } from 'solid-js';

export function reportError(scope: string, error: unknown) {
  console.error(`[${scope}]`, error);
}

export function useReportError(scope: string, error: () => unknown) {
  createEffect(error, (value) => reportError(scope, value));
}

export type Settled<T> = { ok: true; value: T } | { ok: false; error: unknown };

export function settledValue<T>(result: Settled<T> | undefined): T | undefined {
  return result?.ok ? result.value : undefined;
}

export async function settle<T>(request: Promise<T>, scope: string): Promise<Settled<T>> {
  try {
    return { ok: true, value: await request };
  } catch (error) {
    reportError(scope, error);
    return { ok: false, error };
  }
}

export async function optional<T>(request: Promise<T>, scope: string): Promise<T | undefined> {
  return settledValue(await settle(request, scope));
}
