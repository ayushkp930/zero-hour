import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  plugins: [react(), tailwind()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('world-atlas/')) return 'coastlines'
          if (id.includes('node_modules/zod/')) return 'schema'
          if (id.includes('node_modules/three/')) return 'renderer'
          if (id.includes('node_modules/tone/')) return 'audio'
        },
      },
    },
  },
})
