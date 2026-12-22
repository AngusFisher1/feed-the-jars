/// <reference types="vitest/config" />
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Writes dist/sw.js with the exact list of files this build needs offline. */
function serviceWorker(): Plugin {
  return {
    name: 'feed-the-jars-sw',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const built = Object.keys(bundle).filter(
          // Other alphabets' fonts load on demand; the game is in English.
          (f) => /\.(js|css)$/.test(f) || /-latin-wght-.*\.woff2$/.test(f),
        );
        const files = [
          './',
          ...built.sort(),
          'manifest.webmanifest',
          'favicon.svg',
          'icon-192.png',
        ];
        const source = readFileSync('src/sw.js', 'utf8');
        const page = bundle['index.html'];
        const version = createHash('sha256')
          .update(source + files.join() + (page?.type === 'asset' ? String(page.source) : ''))
          .digest('hex')
          .slice(0, 12);
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: source
            .replace('__VERSION__', version)
            .replace("['__FILES__']", JSON.stringify(files)),
        });
      },
    },
  };
}

// GitHub Pages serves project sites from /<repo-name>/.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/feed-the-jars/' : '/',
  plugins: [react(), serviceWorker()],
  test: {
    include: ['src/**/*.test.ts'],
  },
}));
