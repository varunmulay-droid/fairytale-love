import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps the production build portable:
// works on Render, Vercel, Netlify and GitHub Pages project subpaths alike.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1400,
  },
})
