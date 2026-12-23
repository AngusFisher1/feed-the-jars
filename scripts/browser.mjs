/*
 * Shared by the picture scripts. They need Playwright (npm i -g playwright) and the dev server:
 *   npm run dev -- --port 5188
 *   node scripts/make-images.mjs
 */
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';

export const SITE = process.env.SITE ?? 'http://localhost:5188';

function playwright() {
  const require = createRequire(import.meta.url);
  try {
    return require('playwright');
  } catch {
    return require(`${execSync('npm root -g').toString().trim()}/playwright`);
  }
}

export const launch = () => playwright().chromium.launch();

/** Saved progress for a game: `chips` is a list of [jar, chip, how many] on the Household pile. */
export async function saveWith(browser, chips, extra = {}) {
  const page = await browser.newPage();
  await page.goto(`${SITE}/`);
  const saved = await page.evaluate(
    async ([list, more]) => {
      const storage = await import('/src/logic/storage.ts');
      const rules = await import('/src/logic/game.ts');
      const data = storage.defaultSaved();
      Object.assign(data, { setupDone: true, onboardingSeen: true, sound: false }, more);
      for (const [jar, kind, n] of list) {
        for (let i = 0; i < n; i++) {
          data.game = rules.addChip(data.game, data.setup, 'household', jar, kind);
        }
      }
      return JSON.stringify(data);
    },
    [chips, extra],
  );
  await page.close();
  return saved;
}

/** Open the game with that save. */
export async function openWith(browser, saved, options) {
  const page = await browser.newPage(options);
  await page.addInitScript((value) => {
    if (sessionStorage.getItem('seeded')) return;
    localStorage.setItem('feed-the-jars:v1', value);
    sessionStorage.setItem('seeded', '1');
  }, saved);
  await page.goto(`${SITE}/`);
  await page.waitForTimeout(700);
  return page;
}
