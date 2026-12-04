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
        start: { nodeServer: true },
        ssr: false,
        diagnostics: true,
        serverFunctions: { serverSetup: './src/server-config.ts' },
        extensions: ['.jsx', '.tsx'],
      }),
      fileRoutes({ types: true }),
      tailwindcss(),
    ],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
      dedupe: ['solid-js', '@solidjs/web'],
    },
    server: {
      port: 3000,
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
      environment: 'jsdom',
      setupFiles: ['./vitest-setup.ts'],
    },
    build: {
      target: 'esnext',
      assetsInlineLimit: 0,
    },
  };
});
