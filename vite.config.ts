import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  // Keep the public download URL and embed the same source for offline copies.
  define: {
    __PUBLICATIONS_BIB__: JSON.stringify(
      readFileSync(new URL('./public/publications.bib', import.meta.url), 'utf8'),
    ),
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
