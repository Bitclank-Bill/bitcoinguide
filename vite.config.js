import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { oblVideo } from './scripts/obl-video.mjs'

// The site is built into dist/ and served by the Worker (wrangler.jsonc "assets"). While working on the pages alone,
// `npm run dev` sends /api, /media and /files to the Worker `npm run try` runs on 8797, as if they came from it (the
// Worker refuses changes from other origins).
export default defineConfig({
  plugins: [react(), oblVideo()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    // One React, even if a dependency bundles its own copy.
    dedupe: ['react', 'react-dom'],
  },
  server: {
    proxy: Object.fromEntries(['/api', '/media', '/files'].map((p) => [p, { target: 'http://localhost:8797', changeOrigin: true, headers: { origin: 'http://localhost:8797' } }])),
  },
  build: { outDir: 'dist', emptyOutDir: true },
});
