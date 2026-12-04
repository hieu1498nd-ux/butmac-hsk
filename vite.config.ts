import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: process.env.VERCEL ? '/' : './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'react-vendor';
          }
          if (
            id.includes('/src/data/grammar') ||
            id.includes('/src/data/reading') ||
            id.includes('/src/data/writing') ||
            id.includes('/src/data/skillsExtended') ||
            id.includes('/src/data/vocab.ts')
          ) {
            return 'curriculum-data';
          }
          return undefined;
        },
      },
    },
  },
});
