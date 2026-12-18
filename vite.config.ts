/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves project sites from /<repo-name>/.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/feed-the-jars/' : '/',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts'],
  },
}));
