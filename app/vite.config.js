import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // Use relative paths for Electron file:// protocol
  build: {
    outDir: path.join(__dirname, '../build/web'),
    emptyOutDir: true,
  },
})
