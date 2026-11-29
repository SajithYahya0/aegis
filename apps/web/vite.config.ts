import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const PUBLIC_SITE = process.env.VITE_PUBLIC_SITE ?? 'http://localhost:3000';

const SITE_PROXY = {
  '/site-api': {
    target: PUBLIC_SITE,
    changeOrigin: true,
    rewrite: (path: string): string => path.replace(/^\/site-api/, '/api'),
  },
};

export default defineConfig({
  plugins: [react()],
  server: { watch: { usePolling: true }, proxy: SITE_PROXY },
  preview: { proxy: SITE_PROXY },
  build: { target: 'esnext' },
});
