/* Retakes the three phone shots on the welcome page. See scripts/browser.mjs to run it. */
import { writeFileSync } from 'node:fs';
import { launch, openWith, saveWith } from './browser.mjs';
import { FINISHED, PLAYING, streakOf } from './saves.mjs';

const WIDTH = 390;
const HEIGHT = 780;
const BAR = 38;
const browser = await launch();

/** Add the clock and battery, and save it as WebP. */
async function save(page, name) {
  const shot = (await page.screenshot()).toString('base64');
  const data = await page.evaluate(
    async ([src, w, h, bar]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${src}`;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = w * 2;
      canvas.height = h * 2;
      const ctx = canvas.getContext('2d');
      // The bar takes on whatever color is at the top of the screen.
      ctx.drawImage(img, 0, 0, img.width, 2, 0, 0, w * 2, bar * 2 + 2);
      ctx.drawImage(img, 0, bar * 2);
      ctx.scale(2, 2);
      ctx.fillStyle = '#f6f1e3';
      ctx.font = '600 14px "Inter Variable", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText('7:42', 34, 23);
      for (let i = 0; i < 4; i++) ctx.fillRect(296 + i * 5, 25 - i * 2.4, 3, 4 + i * 2.4);
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = '#f6f1e3';
      ctx.beginPath();
      ctx.roundRect(326, 17.5, 23, 11.5, 3.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(328, 19.5, 15, 7.5, 1.8);
      ctx.roundRect(350.5, 21, 1.8, 4.5, 0.9);
      ctx.fill();
      return canvas.toDataURL('image/webp', 0.86).split(',')[1];
    },
    [shot, WIDTH, HEIGHT, BAR],
  );
  writeFileSync(`public/site/${name}.webp`, Buffer.from(data, 'base64'));
}

const phone = { viewport: { width: WIDTH, height: HEIGHT - BAR }, deviceScaleFactor: 2 };

async function play() {
  const page = await openWith(browser, await saveWith(browser, PLAYING), phone);
  // A chip on its way into the one empty jar.
  const chip = await page.locator('[data-chip="500"]').first().boundingBox();
  const jar = await page.locator('[data-jar="cars"] .jar-body').boundingBox();
  await page.mouse.move(chip.x + 28, chip.y + 28);
  await page.mouse.down();
  await page.mouse.move(chip.x + 40, chip.y - 20, { steps: 5 });
  await page.mouse.move(jar.x + jar.width / 2, jar.y + 44, { steps: 10 });
  await page.waitForTimeout(500);
  await save(page, 'play');
}

async function finish() {
  const page = await openWith(browser, await saveWith(browser, FINISHED), phone);
  await page.locator('[data-chip="rest"]').first().click();
  await page.locator('[data-jar="fun"] .jar-add').click();
  await page.waitForTimeout(4500);
  await save(page, 'finish');
}

async function trophies() {
  const page = await openWith(browser, await saveWith(browser, PLAYING, streakOf(5)), phone);
  await page.getByRole('button', { name: 'Trophies' }).click();
  await page.locator('.shelf-row').first().waitFor();
  await page.locator('.trophy-shelf-panel').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(900);
  await save(page, 'trophies');
}

await Promise.all([play(), finish(), trophies()]);
await browser.close();
