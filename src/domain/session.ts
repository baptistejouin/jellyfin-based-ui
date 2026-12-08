import { z } from 'zod';

export const Session = z.object({
  accessToken: z.string().min(1),
});
export type Session = z.output<typeof Session>;
