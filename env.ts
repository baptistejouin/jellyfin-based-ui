import { z } from 'zod';

export default {
  server: {
    JELLYFIN_INTERNAL_URL: z.url(),
    SEERR_INTERNAL_URL: z.url(),
    SEERR_API_KEY: z.string().min(1),
  },
  client: {
    VITE_JELLYFIN_PUBLIC_URL: z.string().default('/jellyfin'),
  },
};
