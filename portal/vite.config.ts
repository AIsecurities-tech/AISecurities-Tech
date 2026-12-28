/// <reference types="vitest/config" />
import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Static hosts such as GitHub Pages serve 404.html for unknown paths; a copy of the app makes deep links work after a refresh. */
const spaFallback = (): Plugin => ({
  name: 'spa-fallback',
  apply: 'build',
  writeBundle(options) {
    const dir = options.dir ?? 'dist';
    copyFileSync(resolve(dir, 'index.html'), resolve(dir, '404.html'));
  },
});

// BASE_PATH lets the app live under a sub-path (for example /portal/); defaults to the site root.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), spaFallback()],
  server: { port: 4400 },
  test: { environment: 'jsdom', globals: false, include: ['src/**/*.test.{ts,tsx}'], testTimeout: 20000, env: { VITE_AUTH_MODE: 'mock' } },
});
