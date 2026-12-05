import { z } from 'zod';

export const RequestAccount = z.object({
  canRequestMovies: z.boolean(),
  canRequestSeries: z.boolean(),
  autoApproveMovies: z.boolean(),
  autoApproveSeries: z.boolean(),
});
export type RequestAccount = z.infer<typeof RequestAccount>;
