/// <reference types="vitest/config" />
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** The iPhone app carries only the game, so drop the tags that are for browsers and link previews. */
function appPage(): Plugin {
  return {
    name: 'feed-the-jars-app-page',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replace(/\s*<link rel="(icon|manifest|apple-touch-icon)"[^>]*>/g, '')
          .replace(/\s*<meta\s+(property="og:|name="twitter:)[^>]*>/g, ''),
    },
  };
}

/** Writes dist/sw.js with the exact list of files this build needs offline. */
function serviceWorker(): Plugin {
  return {
    name: 'feed-the-jars-sw',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        // The marketing page's own files. The installed game doesn't need them offline.
        const siteOnly = (f: string) => /^assets\/welcome-/.test(f);
        const built = Object.keys(bundle).filter(
          // Other alphabets' fonts load on demand; the game is in English.
          (f) => !siteOnly(f) && (/\.(js|css)$/.test(f) || /-latin-wght-.*\.woff2$/.test(f)),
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
export default defineConfig(({ command, isPreview, mode }) => {
  const test = { include: ['src/**/*.test.ts'] };
  // `npm run build:ios`: the game alone, with relative paths, for Capacitor to put in the app.
  if (mode === 'ios') {
    return {
      base: './',
      publicDir: false as const,
      plugins: [react(), appPage()],
      build: { outDir: 'dist-ios', target: 'safari16' },
      test,
    };
  }
  return {
    base: command === 'build' || isPreview ? '/feed-the-jars/' : '/',
    plugins: [react(), serviceWorker()],
    // Two pages: the game at the root, and the marketing site at /welcome/.
    build: { rolldownOptions: { input: { index: 'index.html', welcome: 'welcome/index.html' } } },
    test,
  };
});
