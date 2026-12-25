import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import netlify from "@netlify/vite-plugin";
import preloader from './preloader/plugin.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), preloader()],
  build: {
    // One stylesheet for all lazy pages, so styles never shift when a page chunk loads
    cssCodeSplit: false,
  },
})
