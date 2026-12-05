import { createEffect } from 'solid-js';

import { ServiceError, type ServiceErrorCode } from '@/domain/errors';

const ERROR_MESSAGES: Record<ServiceErrorCode, string> = {
  'invalid-credentials': 'Wrong username or password.',
  unauthorized: 'Your session has expired. Please sign in again.',
  unreachable: "Can't reach the server.",
  'playback-unavailable': "This item can't be played right now.",
  'requests-unavailable': "Requests aren't available right now.",
  unknown: 'Something went wrong. Please try again.',
};

export function errorMessage(error: unknown): string {
  return ERROR_MESSAGES[error instanceof ServiceError ? error.code : 'unknown'];
}

export function useReportError(scope: string, error: () => unknown) {
  createEffect(error, (value) => {
    console.error(`[${scope}]`, value);
  });
}
