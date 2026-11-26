import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { handleRaceApiRequest } from './src/server/raceApiHandler.mjs';

interface MiddlewareReq {
  url?: string;
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { setNoDelay?: (noDelay?: boolean) => void } | null;
  on(event: string, listener: (...args: any[]) => void): unknown;
  destroy(): void;
}

interface MiddlewareRes {
  statusCode: number;
  headersSent: boolean;
  writableEnded: boolean;
  socket?: { setNoDelay?: (noDelay?: boolean) => void } | null;
  setHeader(name: string, value: string): void;
  writeHead(statusCode: number, headers?: Record<string, string>): unknown;
  flushHeaders?: () => void;
  write(chunk: string): boolean;
  end(chunk?: string): unknown;
}

interface MiddlewareHost {
  middlewares: {
    use: (
      fn: (
        req: MiddlewareReq,
        res: MiddlewareRes,
        next: () => void,
      ) => void,
    ) => unknown;
  };
}

function parkingBenchServerApiPlugin(env: Record<string, string>): Plugin {
  const attach = (server: MiddlewareHost) => {
    server.middlewares.use(
      (req: MiddlewareReq, res: MiddlewareRes, next: () => void) => {
        const pathname = (req.url || '/').split('?')[0];
        if (pathname !== '/api/race/plan' && pathname !== '/api/health') {
          next();
          return;
        }
        handleRaceApiRequest(req, res, env).catch((err: unknown) => {
          console.error('[vite-api] Unhandled /api error:', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ ok: false, error: 'Internal server error.' }));
          } else if (!res.writableEnded) {
            res.end();
          }
        });
      },
    );
  };

  return {
    name: 'parking-bench-server-api',
    configureServer: attach,
    configurePreviewServer: attach,
  };
}

export default defineConfig(({ mode }: { mode: string }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      parkingBenchServerApiPlugin(env),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'Parking Bench',
          short_name: 'ParkBench',
          description:
            'Race Gemini 4 Hydrogen and Decisions API across 5 solvable 6x6 3D sliding-car puzzles with live visual thinking traces and Lyria 3.5 audio.',
          theme_color: '#EBE4D8',
          background_color: '#EBE4D8',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          categories: ['games', 'puzzle'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,mp3,glb}'],
          maximumFileSizeToCacheInBytes: 16 * 1024 * 1024,
          navigateFallbackDenylist: [/^\/api\//, /^\/\.well-known\//],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/storage\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gcs-assets-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\/api\/.*/i,
              handler: 'NetworkOnly',
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true as const,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    build: {
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: 3000,
    },
  };
});
