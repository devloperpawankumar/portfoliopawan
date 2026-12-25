import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // In development the API is reached through the same address, like on the live site.
    proxy: Object.fromEntries(
      ['/api', '/send-email'].map((path) => [path, process.env.API_PROXY ?? 'http://localhost:5000']),
    ),
  },
});
