import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // Split heavy, rarely-changing vendors into their own chunks so app code
    // can update without re-downloading the whole framework.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('@mui') || id.includes('@emotion')) return 'mui'
          if (id.includes('date-fns')) return 'datefns'
          if (id.includes('react') || id.includes('scheduler')) return 'react'
          return undefined
        },
      },
    },
    chunkSizeWarningLimit: 700,
  },
  server: {
    // Proxy API calls to the local mock-json-api server (`npm run mock`).
    // Only used when VITE_USE_MOCK_API=true (see `npm run dev:mock`); otherwise
    // the client reads the bundled JSON directly. The error handler keeps the
    // dev console quiet if the mock server happens to be offline.
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (_err, _req, res) => {
            if (res && 'writeHead' in res && !res.headersSent) {
              res.writeHead(503, { 'Content-Type': 'application/json' })
              res.end('{"error":"mock API offline"}')
            }
          })
        },
      },
    },
  },
})
