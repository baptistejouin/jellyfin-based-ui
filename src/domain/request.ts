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

export const RequestStatus = z.object({
  state: RequestState,
  libraryId: z.string().optional(),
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

export const RequestAccount = z.object({
  canRequestMovies: z.boolean(),
  canRequestSeries: z.boolean(),
  autoApproveMovies: z.boolean(),
  autoApproveSeries: z.boolean(),
});
export type RequestAccount = z.output<typeof RequestAccount>;
