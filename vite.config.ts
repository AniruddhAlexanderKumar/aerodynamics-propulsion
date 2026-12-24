import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev/preview server binds to 0.0.0.0 so the app can be served through
// Arena's live-preview proxy and by Vercel without host restrictions.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: true,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
