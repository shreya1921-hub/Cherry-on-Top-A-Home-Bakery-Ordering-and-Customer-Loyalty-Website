import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// host: true lets you open the site on your phone (same Wi-Fi) while developing
export default defineConfig({
  plugins: [react()],
  server: { host: true },
})
