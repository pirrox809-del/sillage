import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, open: false },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          // Solo le icone restano un vendor chunk dell'entry. I grafici seguono
          // le pagine lazy (Dashboard, Confronta): nessun modulepreload all'avvio.
          icons: ['lucide-react'],
        },
      },
    },
  },
});
