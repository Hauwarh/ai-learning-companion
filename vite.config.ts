import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// The app is hosted on GitHub Pages under a subpath:
// https://hauwarh.github.io/ai-learning-companion/
const base = '/ai-learning-companion/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    // Makes the app installable: writes manifest.webmanifest and a service worker
    // that caches the built files so the app can open even with a poor connection.
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon-64.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'AI Learning Companion',
        short_name: 'Learn Companion',
        description: 'A personal AI and machine learning learning companion.',
        id: base,
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f5f7f6',
        theme_color: '#2f6f68',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,webmanifest}'],
        // Offline / deep links inside the app are served the app's index.html.
        navigateFallback: base + 'index.html',
        // Pyodide is not part of this build. The code worker loads it from
        // https://cdn.jsdelivr.net/pyodide/ at runtime. Do not add a runtime
        // cache route for that CDN: the files are large, and lessons must
        // keep working offline without them.
      },
    }),
  ],
})
