import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({

  plugins: [

    react(),

    // 2417185: Shared PWA infrastructure for Version 1.1.
    VitePWA({

      strategies: 'generateSW',

      filename: 'sw.js',

      // Keep existing manual service worker registration.
      injectRegister: null,

      registerType: 'prompt',

      // CampusEats Web App Manifest.
      manifest: {

        id: '/',
        name: 'CampusEats',
        short_name: 'CampusEats',

        description:
          'Browse campus food vendors and pre-order meals.',

        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#00685e',
        background_color: '#f5f6f8',

        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],

      },

      workbox: {

        // Precache application shell and static assets.
        globPatterns: [
          '**/*.{js,css,html,svg,png,ico,woff,woff2}',
        ],
        // 2411761: leave the vendor-only Insights files out of the precache.
        // The Vendor Insights route below caches them instead.
        globIgnores: ['**/node_modules/**/*', '**/InsightsPage-*'],
        
        cleanupOutdatedCaches: true,

        navigateFallback: '/index.html',

        navigateFallbackDenylist: [
          /^\/api\//,
        ],

        // Individual feature runtime caching routes
        // will be added by each group member.
                runtimeCaching: [

          // Feature: Vendor Insights · owner 2411761
          // Saves the Insights page's JS and CSS the first time a vendor opens it.
          {
            urlPattern: /\/assets\/InsightsPage-.*\.(?:js|css)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'vendor-insights',
              expiration: { maxEntries: 4 },
              cacheableResponse: { statuses: [200] },
            },
          },

          // Feature: Ratings · owner 2418979
          {
            urlPattern: ({ url }) => url.pathname === '/data/ratings.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'ratings-data' },
          },

        ],

      },

      devOptions: {
        enabled: false,
      },

    }),

  ],

  // Vitest configuration.
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.js'],
  },

})