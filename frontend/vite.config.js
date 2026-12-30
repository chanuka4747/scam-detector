import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const backend = 'http://localhost:8000';

// PWA: the same React codebase installs on a phone (Android Chrome /
// iOS Safari "Add to Home Screen") and runs as a normal web app.
// The service worker precaches the app shell so the installed app opens
// offline; analysis then falls back to the on-device detector
// (src/detector/detector.js). API calls are never cached.
export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/scam-detector/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Scam Message Detector — Sinhala, Tamil & English',
        short_name: 'Scam Detector',
        description:
          'Check suspicious Sinhala, Tamil and English messages before you act. Trilingual, explainable, works offline on your device.',
        lang: 'en',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#ffffff',
        background_color: '#e8eefc',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,ico}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: 'index.html',
        // Never serve the SPA shell (or a cache) for API calls.
        navigateFallbackDenylist: [/^\/(analyze|extract|feedback|admin|health)/],
        runtimeCaching: [
          {
            // tesseract.js worker/core + Tamil/Sinhala/English language data are
            // fetched from a CDN on first OCR use; cache them so screenshot
            // OCR keeps working offline afterwards.
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'tesseract-cdn',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 90 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/tessdata\.projectnaptha\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'tesseract-lang-data',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 90 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/analyze': backend,
      '/extract': backend,
      '/feedback': backend,
      '/admin': backend,
      '/health': backend,
    },
  },
}));
