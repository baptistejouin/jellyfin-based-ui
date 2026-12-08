import { z } from 'zod';

export const User = z.object({
  id: z.string(),
  name: z.string(),
  avatarUrl: z.string().optional(),
  isAdmin: z.boolean(),
});
export type User = z.output<typeof User>;
