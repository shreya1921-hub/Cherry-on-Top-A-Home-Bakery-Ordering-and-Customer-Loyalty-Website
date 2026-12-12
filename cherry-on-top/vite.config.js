import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// host: true lets you open the site on your phone (same Wi-Fi) while developing
export default defineConfig({
  plugins: [react()],
  server: { host: true },
  build: {
    // production config: split libraries into their own files so they are cached separately
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          state: ['zustand', 'axios'],
        },
      },
    },
  },
})
