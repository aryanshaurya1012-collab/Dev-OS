import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('three') || id.includes('@react-three') || id.includes('maath') || id.includes('postprocessing')) {
            return 'vendor-three';
          }
          if (id.includes('framer-motion') || id.includes('lucide-react')) {
            return 'vendor-motion';
          }
          if (id.includes('react-dom') || id.includes('/react/') || id.includes('\\react\\')) {
            return 'vendor-react';
          }
          return undefined;
        },
      },
    },
  },
})
