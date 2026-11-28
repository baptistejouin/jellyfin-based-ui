import { z } from 'zod';

// Typed env, probed by @solidjs/vite-plugin. `server` vars are read from
// process.env at boot (virtual:solid-env/server, server modules only).
// `client` vars need the VITE_ prefix and are baked into the bundle.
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
