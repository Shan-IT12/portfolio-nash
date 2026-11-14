import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    headers: { 'Referrer-Policy': 'strict-origin-when-cross-origin' },
    // Avoid Windows EBUSY crashes when downloaded assets are briefly locked.
    watch: { usePolling: true, interval: 300 },
  },
});
