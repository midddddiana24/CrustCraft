import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    watch: {
      // Playwright rewrites these while running; ignore them to avoid Windows file locks.
      ignored: ['**/playwright-report/**', '**/test-results/**']
    }
  },
  css: {
    postcss: './postcss.config.js'
  }
})
