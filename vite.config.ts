import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { fileRoutes } from 'filesystem-routing/vite';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import solid from '@solidjs/vite-plugin';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      solid({
        // Node server (dist/server/node.js) for "use server" functions.
        start: { nodeServer: true },
        // Client-rendered pages; server functions keep working.
        ssr: false,
        diagnostics: true,
        serverFunctions: { serverSetup: './src/server-config.ts' },
        extensions: ['.jsx', '.tsx'],
      }),
      fileRoutes({ types: true }),
      tailwindcss(),
    ],
    server: {
      port: 3000,
      // Dev only: mimics the production reverse proxy so the browser reaches
      // Jellyfin on the same origin under /jellyfin.
      proxy: {
        '/jellyfin': {
          target: env.JELLYFIN_INTERNAL_URL,
          changeOrigin: true,
          ws: true,
          rewrite: (path) => path.replace(/^\/jellyfin/, ''),
        },
      },
    },
    test: {
      globals: false,
      setupFiles: ['./vitest-setup.ts'],
      projects: [
        {
          extends: true,
          test: {
            name: 'client',
            environment: 'jsdom',
            include: ['src/**/*.test.tsx'],
          },
        },
        {
          extends: true,
          test: {
            name: 'server',
            environment: 'node',
            include: ['src/server/**/*.test.ts'],
            alias: [
              {
                find: 'virtual:solid-env/server',
                replacement: fileURLToPath(
                  new URL('./vitest-env-server-stub.ts', import.meta.url),
                ),
              },
            ],
          },
        },
      ],
    },
    build: {
      target: 'esnext',
      assetsInlineLimit: 0,
    },
  };
});
