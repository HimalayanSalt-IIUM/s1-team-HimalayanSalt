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

        cleanupOutdatedCaches: true,

        navigateFallback: '/index.html',

        navigateFallbackDenylist: [
          /^\/api\//,
        ],

        // Individual feature runtime caching routes
        // will be added by each group member.
        runtimeCaching: [],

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