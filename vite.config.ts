import { execFileSync } from 'node:child_process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

function shortSha(): string {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    return 'dev'
  }
}

// The app is hosted on GitHub Pages under a subpath:
// https://hauwarh.github.io/ai-learning-companion/
const base = '/ai-learning-companion/'

// https://vite.dev/config/
export default defineConfig({
  base,
  define: {
    __APP_VERSION__: JSON.stringify('V0.3.1'),
    __APP_BUILD_SHA__: JSON.stringify(shortSha()),
    __APP_BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  plugins: [
    react(),
    tailwindcss(),
    // Makes the app installable: writes manifest.webmanifest and a service worker
    // that caches the built files so the app can open even with a poor connection.
    VitePWA({
      registerType: 'autoUpdate',
      // The app calls useRegisterSW itself, so a new worker can show
      // "tap to reload" instead of refreshing the page with no warning.
      injectRegister: null,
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
        background_color: '#fcfcfa',
        theme_color: '#232c6b',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,webmanifest,woff,woff2}'],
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
