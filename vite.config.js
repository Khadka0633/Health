import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Nexus Fitness',
        short_name: 'Nexus',
        description: 'Offline diet plan, weight tracker, and gym attendance tracker',
        theme_color: '#001A3D',
        background_color: '#001A3D',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        // Cache everything needed for full offline use
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
        // Make sure navigation works fully offline (SPA fallback)
        navigateFallback: '/index.html',
        runtimeCaching: []
      },
      devOptions: {
        enabled: true
      }
    })
  ],
  server: {
    host: true
  }
})
