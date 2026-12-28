import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

const sharedEntry = fileURLToPath(new URL('../../shared/src/index.ts', import.meta.url))
const repoRoot = fileURLToPath(new URL('../..', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), tailwindcss()],
  resolve: {
    // Use the shared chess rules straight from source (no build step needed).
    alias: { shared: sharedEntry },
  },
  server: {
    // Allow the dev server to read ../../shared (outside this folder).
    fs: { allow: [repoRoot] },
    proxy: {
      "/ws": {
        target: "ws://localhost:5000",
        ws: true
      }
    }
  },
})