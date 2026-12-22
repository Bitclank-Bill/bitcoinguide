import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// The site is built into dist/ and served by the Worker (wrangler.jsonc "assets"). While working on the pages alone,
// `npm run dev` proxies /api to a `wrangler dev` started with `npm run worker:dev`.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    // One React, even if a dependency bundles its own copy.
    dedupe: ['react', 'react-dom'],
  },
  server: {
    proxy: { '/api': 'http://127.0.0.1:8787', '/media': 'http://127.0.0.1:8787', '/files': 'http://127.0.0.1:8787' },
  },
  build: { outDir: 'dist', emptyOutDir: true },
});
