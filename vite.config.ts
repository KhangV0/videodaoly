import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

function piperWasmAssetsPlugin(): Plugin {
  const piperBuildDir = path.resolve(
    __dirname,
    'node_modules/@diffusionstudio/piper-wasm/build'
  );
  const ortDistDir = path.resolve(__dirname, 'node_modules/onnxruntime-web/dist');

  const assetSources: Record<string, string> = {
    'piper_phonemize.js': path.join(piperBuildDir, 'piper_phonemize.js'),
    'piper_phonemize.wasm': path.join(piperBuildDir, 'piper_phonemize.wasm'),
    'piper_phonemize.data': path.join(piperBuildDir, 'piper_phonemize.data'),
    'ort-wasm-simd-threaded.mjs': path.join(ortDistDir, 'ort-wasm-simd-threaded.mjs'),
    'ort-wasm-simd-threaded.wasm': path.join(ortDistDir, 'ort-wasm-simd-threaded.wasm'),
    'ort-wasm-simd-threaded.jsep.mjs': path.join(ortDistDir, 'ort-wasm-simd-threaded.jsep.mjs'),
    'ort-wasm-simd-threaded.jsep.wasm': path.join(ortDistDir, 'ort-wasm-simd-threaded.jsep.wasm'),
  };

  const getMimeType = (filename: string): string => {
    if (filename.endsWith('.js') || filename.endsWith('.mjs')) {
      return 'application/javascript; charset=utf-8';
    }
    if (filename.endsWith('.wasm')) {
      return 'application/wasm';
    }
    return 'application/octet-stream';
  };

  return {
    name: 'piper-wasm-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url ?? '').split('?')[0];
        if (!cleanUrl.startsWith('/tts-wasm/')) {
          next();
          return;
        }
        const fileName = cleanUrl.slice('/tts-wasm/'.length);
        const filePath = assetSources[fileName];
        if (!filePath || !fs.existsSync(filePath)) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }
        res.setHeader('Content-Type', getMimeType(fileName));
        res.setHeader('Cache-Control', 'public, max-age=3600');
        fs.createReadStream(filePath).pipe(res);
      });
    },
    closeBundle(error?: Error) {
      if (error) return;
      const distWasmDir = path.resolve(__dirname, 'dist/tts-wasm');
      fs.mkdirSync(distWasmDir, {recursive: true});
      for (const [name, src] of Object.entries(assetSources)) {
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(distWasmDir, name));
        }
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      piperWasmAssetsPlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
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
          name: 'Đạo Lý Viral Studio',
          short_name: 'Đạo Lý App',
          description:
            'Studio dựng video đạo lý tự động hoàn toàn offline: kịch bản, TTS .ONNX, nhạc nền, phụ đề karaoke và xuất video MP4/WebM.',
          theme_color: '#0C1018',
          background_color: '#090D14',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          lang: 'vi',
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
          maximumFileSizeToCacheInBytes: 35 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,woff,woff2,wasm,data,mjs}'],
          navigateFallback: '/index.html',
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 16,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 32,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
    optimizeDeps: {
      exclude: [
        'onnxruntime-web',
        '@mintplex-labs/piper-tts-web',
        '@diffusionstudio/piper-wasm',
      ],
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
