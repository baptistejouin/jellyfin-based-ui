import type { RequestState } from '@/domain/request';

export const REQUEST_BADGES: Partial<Record<RequestState, string>> = {
  processing: 'Processing',
  partial: 'Partial',
  available: 'Available',
  failed: 'Failed',
};
