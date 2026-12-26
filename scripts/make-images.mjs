/* Redraws the app icons, the favicon and the social images. See scripts/browser.mjs to run it. */
import { writeFileSync } from 'node:fs';
import { SITE, launch } from './browser.mjs';

const ASSETS = 'ios/App/App/Assets.xcassets';

const browser = await launch();
async function shoot(name, path, { width = 1280, scale = 1 } = {}) {
  const page = await browser.newPage({
    viewport: { width, height: 700 },
    deviceScaleFactor: scale,
  });
  await page.goto(`${SITE}/kit?picture=${name}`);
  await page.waitForSelector('#picture');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#picture').screenshot({ path });
  await page.close();
}

const page = await browser.newPage();
await page.goto(`${SITE}/kit?picture=mark`);
await page.waitForSelector('#picture svg');
const mark = await page.locator('#picture svg').evaluate((el) => {
  el.removeAttribute('aria-hidden');
  return el.outerHTML;
});
writeFileSync('public/favicon.svg', `${mark}\n`);

await Promise.all([
  shoot('icon', 'public/icon-512.png', { width: 512 }),
  shoot('icon', 'public/icon-192.png', { width: 512, scale: 192 / 512 }),
  shoot('icon', 'public/apple-touch-icon.png', { width: 512, scale: 180 / 512 }),
  // The iPhone app's icon, and the logo on its launch screen (160 points wide)
  shoot('icon', `${ASSETS}/AppIcon.appiconset/AppIcon-512@2x.png`, { width: 512, scale: 2 }),
  ...[1, 2, 3].map((n) =>
    shoot('icon', `${ASSETS}/Splash.imageset/splash@${n}x.png`, {
      width: 512,
      scale: (160 * n) / 512,
    }),
  ),
  shoot('social', 'public/site/social.png'),
  shoot('social', 'docs/media/social-preview.png'),
  shoot('og', 'public/og.png'),
  shoot('banner', 'docs/media/banner.png', { scale: 2 }),
]);
await browser.close();
