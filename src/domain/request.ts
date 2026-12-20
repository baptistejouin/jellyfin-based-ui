import { z } from 'zod';

export const RequestState = z.enum([
  'requestable',
  'processing',
  'partial',
  'available',
  'failed',
  'blocked',
]);
export type RequestState = z.output<typeof RequestState>;

export const RequestApproval = z.enum(['pending', 'declined']);
export type RequestApproval = z.output<typeof RequestApproval>;

export const RequestStatus = z.object({
  state: RequestState,
  libraryId: z.string().optional(),
  approval: RequestApproval.optional(),
  download: z.number().min(0).max(1).optional(),
  requestedBy: z.string().optional(),
  requestedAt: z.string().optional(),
});
export type RequestStatus = z.output<typeof RequestStatus>;

export const SeasonAvailability = z.object({
  number: z.number(),
  name: z.string(),
  episodeCount: z.number(),
  state: RequestState,
});
export type SeasonAvailability = z.output<typeof SeasonAvailability>;

export const CatalogEpisode = z.object({
  number: z.number(),
  title: z.string(),
  overview: z.string().optional(),
  thumbUrl: z.string().optional(),
  airDate: z.string().optional(),
});
export type CatalogEpisode = z.output<typeof CatalogEpisode>;

export const RequestQuota = z.object({
  limit: z.number(),
  remaining: z.number(),
  days: z.number().optional(),
});
export type RequestQuota = z.output<typeof RequestQuota>;

export const RequestAllowance = z.object({
  allowed: z.boolean(),
  quota: RequestQuota.optional(),
});
export type RequestAllowance = z.output<typeof RequestAllowance>;

export const RequestAccount = z.object({
  movie: RequestAllowance,
  series: RequestAllowance,
});
export type RequestAccount = z.output<typeof RequestAccount>;
