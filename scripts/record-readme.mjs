/*
 * Re-records the README's GIFs and screenshots. Needs ffmpeg as well; see scripts/browser.mjs.
 * Name clips to redo only those: node scripts/record-readme.mjs hero themes
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SITE, launch, openWith, saveWith } from './browser.mjs';
import { FINISHED, FULL, PLAYING, streakOf } from './saves.mjs';

const DESKTOP = { viewport: { width: 1440, height: 990 } };
const PHONE = { viewport: { width: 390, height: 780 } };
const FPS = 12;

/** A dot that follows the mouse, since recordings don't show the cursor. */
function showPointer() {
  const dot = document.createElement('div');
  dot.style.cssText =
    'position:fixed;left:-60px;top:-60px;width:26px;height:26px;margin:-13px;border-radius:50%;' +
    'background:rgb(255 255 255/.3);box-shadow:inset 0 0 0 2px #fff,0 0 0 1.5px rgb(0 0 0/.5);' +
    'z-index:2147483647;pointer-events:none;transition:scale .12s';
  addEventListener('pointermove', (e) => {
    // Stay on top of an open dialog.
    const top = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body;
    if (dot.parentNode !== top) top.append(dot);
    dot.style.left = `${e.clientX}px`;
    dot.style.top = `${e.clientY}px`;
  });
  addEventListener('pointerdown', () => (dot.style.scale = '.7'), true);
  addEventListener('pointerup', () => (dot.style.scale = '1'), true);
}

function hand(page) {
  const wait = (ms) => page.waitForTimeout(ms);
  const center = async (target) => {
    const loc = typeof target === 'string' ? page.locator(target).first() : target;
    await loc.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const floor =
        document.querySelector('.chip-tray')?.getBoundingClientRect().top ?? innerHeight;
      const fixed = floor > innerHeight / 2 && !el.closest('.chip-tray');
      if (box.top < 0 || box.bottom > (fixed ? floor : innerHeight)) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    });
    await wait(350);
    const box = await loc.boundingBox();
    return [box.x + box.width / 2, box.y + box.height / 2];
  };
  const tap = async (target, after = 450) => {
    const [x, y] = await center(target);
    await page.mouse.move(x, y, { steps: 9 });
    await wait(90);
    await page.mouse.down();
    await wait(70);
    await page.mouse.up();
    await wait(after);
  };
  return {
    wait,
    tap,
    button: (name, after) => tap(page.getByRole('button', { name }).first(), after),
    chip: (kind) => tap(`[data-chip="${kind}"]`, 200),
    add: (jar, after) => tap(`[data-jar="${jar}"] .jar-add`, after),
    drag: async (kind, jar, after = 500) => {
      const from = await center(`[data-chip="${kind}"]`);
      const to = await center(`[data-jar="${jar}"] .jar-body`);
      await page.mouse.move(...from, { steps: 8 });
      await page.mouse.down();
      await page.mouse.move(from[0] + 12, from[1] + 12, { steps: 3 });
      await page.mouse.move(to[0], to[1] - 40, { steps: 16 });
      await wait(120);
      await page.mouse.up();
      await wait(after);
    },
  };
}

/** Record what `act` does, then write it as a GIF of that width. */
async function record(browser, name, save, screen, width, act) {
  const page = await openWith(browser, save, screen);
  const resume = page.getByRole('button', { name: 'Resume couples game' });
  if (await resume.count()) await resume.click();
  page.setDefaultTimeout(8000);
  await page.evaluate(showPointer);
  const dir = mkdtempSync(join(tmpdir(), 'clip-'));
  const frames = [];
  const cdp = await page.context().newCDPSession(page);
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const file = join(dir, `${frames.length}.jpg`);
    writeFileSync(file, Buffer.from(data, 'base64'));
    frames.push({ file, at: metadata.timestamp });
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95 });
  await act(hand(page), page);
  await cdp.send('Page.stopScreencast');
  await page.close();

  const list = frames.map(({ file, at }, i) => {
    const next = frames[i + 1]?.at ?? at;
    return `file '${file}'\nduration ${(next - at).toFixed(3)}`;
  });
  // Hold the last picture before it loops.
  const { file: last } = frames.at(-1);
  list.push(`file '${last}'\nduration 2.5`, `file '${last}'`);
  writeFileSync(join(dir, 'list.txt'), list.join('\n'));
  execFileSync('ffmpeg', [
    ...['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt')],
    '-filter_complex',
    `fps=${FPS},scale=${width}:-2:flags=lanczos,split[a][b];` +
      '[a]palettegen=max_colors=160:stats_mode=diff[p];' +
      '[b][p]paletteuse=dither=none:diff_mode=rectangle',
    `docs/media/${name}.gif`,
  ]);
  rmSync(dir, { recursive: true });
  console.log(name);
}

/** A couples game, part way through. Each chip is [jar, chip, cents, player]. */
function couples(chips, more) {
  return {
    couples: {
      version: 1,
      pool: 'household',
      total: 980000,
      phase: 'play',
      turn: 0,
      wishes: [
        ['savings', 'fun'],
        ['debt', 'cats'],
      ],
      hearts: [[], []],
      swaps: [2, 2],
      chips: chips.map(([jar, kind, value, by], i) => ({ id: i + 1, jar, kind, value, by })),
      nextId: chips.length + 1,
      moves: [],
      recap: [],
      lastTurn: false,
      signed: [false, false],
      ...more,
    },
  };
}
const MIDWAY = [
  ['housing', '1k', 100000, 0],
  ['savings', '1k', 100000, 0],
  ['groceries', '500', 50000, 1],
  ['debt', '1k', 100000, 1],
  ['bills', '1k', 100000, 1],
  ['cats', '500', 50000, 1],
];
const LAST_TURN = [
  ['housing', '1k', 100000, 0],
  ['housing', '1k', 100000, 1],
  ['housing', '500', 50000, 0],
  ['groceries', '1k', 100000, 1],
  ['cars', '500', 50000, 0],
  ['cars', '100', 10000, 0],
  ['cars', '100', 10000, 1],
  ['cars', '100', 10000, 1],
  ['bills', '1k', 100000, 1],
  ['bills', '100', 10000, 0],
  ['bills', '100', 10000, 0],
  ['debt', '1k', 100000, 1],
  ['savings', '1k', 100000, 0],
  ['savings', '1k', 100000, 0],
  ['savings', '100', 10000, 0],
  ['fun', '500', 50000, 0],
  ['fun', '100', 10000, 0],
  ['fun', '100', 10000, 0],
  ['cats', '500', 50000, 1],
];

const clips = {
  hero: async (b) =>
    record(b, 'hero', await saveWith(b, []), DESKTOP, 900, async (h) => {
      await h.wait(700);
      await h.drag('1k', 'housing');
      await h.drag('1k', 'housing');
      await h.drag('500', 'groceries');
      await h.drag('1k', 'bills');
      await h.drag('1k', 'debt');
      await h.drag('500', 'cats', 900);
      await h.drag('rest', 'savings', 5200);
    }),
  mirror: async (b) =>
    record(b, 'mirror', await saveWith(b, []), DESKTOP, 900, async (h) => {
      await h.wait(500);
      await h.drag('1k', 'housing');
      await h.drag('1k', 'housing');
      await h.drag('500', 'groceries');
      await h.drag('1k', 'savings', 900);
      await h.button('Partner A', 2200);
      await h.button('Partner B', 2200);
    }),
  mobile: async (b) =>
    record(b, 'mobile', await saveWith(b, []), PHONE, 320, async (h) => {
      await h.wait(500);
      await h.chip('1k');
      await h.add('housing', 350);
      await h.add('housing', 350);
      await h.add('groceries', 350);
      await h.add('bills', 350);
      await h.add('debt', 350);
      await h.chip('500');
      await h.add('cats', 350);
      await h.chip('rest');
      await h.add('savings', 5000);
    }),
  history: async (b) =>
    record(
      b,
      'history',
      await saveWith(b, [
        ['housing', '1k', 1],
        ['savings', '1k', 1],
        ['fun', '500', 1],
      ]),
      PHONE,
      320,
      async (h, page) => {
        await h.chip('500');
        await h.add('cats', 700);
        await h.chip('100');
        await h.add('groceries', 700);
        await h.button('History', 1300);
        await h.tap(
          page
            .locator('li')
            .filter({ hasText: 'to Cat tax' })
            .getByRole('button', { name: /^Undo/ }),
          1300,
        );
        await h.button('Close', 700);
        await h.tap('[data-jar="cats"] .jar-body', 1800);
      },
    ),
  themes: async (b) =>
    record(b, 'themes', await saveWith(b, FULL.slice(0, 9)), DESKTOP, 900, async (h, page) => {
      await h.wait(600);
      for (const name of ['Astronaut', 'Dragon', 'Octopus', 'Goblin']) {
        await h.button('Themes', 500);
        await h.tap(page.locator('.theme-tile').filter({ hasText: name }), 700);
        const close = page.getByRole('button', { name: 'Close' });
        if (await close.count()) await h.tap(close.first(), 0);
        await h.wait(1300);
      }
    }),
  'couples-secrets': async (b) =>
    record(b, 'couples-secrets', await saveWith(b, []), PHONE, 320, async (h, page) => {
      await h.button('Couples mode', 1500);
      await h.button('Start', 700);
      const wish = (jar) => h.tap(page.locator('.wish').filter({ hasText: jar }), 450);
      await wish('Savings');
      await wish('Fun money');
      await h.button('Lock them in', 1100);
      await h.button('I’m Partner B', 700);
      await wish('Debt smash');
      await wish('Cat tax');
      await h.button('Lock them in', 1600);
    }),
  'couples-turn': async (b) =>
    record(b, 'couples-turn', await saveWith(b, [], couples(MIDWAY)), PHONE, 320, async (h) => {
      await h.wait(500);
      await h.chip('1k');
      await h.add('housing');
      await h.add('savings');
      await h.chip('500');
      await h.add('fun', 700);
      await h.button(/Heart on Debt smash/, 900);
      await h.button('Pass to Partner B', 900);
      await h.button('I’m Partner B', 1100);
      await h.button(/last chip out of Fun money/, 700);
      await h.add('cats', 1800);
    }),
  'couples-reveal': async (b) =>
    record(
      b,
      'couples-reveal',
      await saveWith(
        b,
        [],
        couples(LAST_TURN, { turn: 1, lastTurn: true, hearts: [['debt', 'housing'], ['savings']] }),
      ),
      PHONE,
      320,
      async (h) => {
        await h.wait(500);
        await h.button(/Heart on Fun money/, 700);
        await h.button('Reveal the secret jars', 2600);
        await h.button('Sign as Partner A', 500);
        await h.button('Sign as Partner B', 4200);
      },
    ),
  trophies: async (b) => {
    const save = await saveWith(b, FINISHED, streakOf(5));
    const page = await openWith(b, save, {
      viewport: { width: 1180, height: 1400 },
      deviceScaleFactor: 2,
    });
    await page.getByRole('button', { name: 'Trophies' }).click();
    await page.waitForTimeout(900);
    await page.locator('dialog[open]').screenshot({ path: 'docs/media/trophies.png' });
  },
  'share-view': async (b) => {
    const page = await b.newPage({ viewport: { width: 620, height: 900 }, deviceScaleFactor: 2 });
    await page.goto(`${SITE}/`);
    const url = await page.evaluate(async (origin) => {
      const share = await import('/src/logic/share.ts');
      const jars = {
        ...{ housing: 2900, groceries: 1000, cars: 700, bills: 1200 },
        ...{ debt: 1000, savings: 1800, fun: 800, cats: 400 },
      };
      return share.shareUrl(`${origin}/`, share.toTenths(jars, 9800));
    }, SITE);
    await page.goto(url);
    await page.waitForTimeout(700);
    const card = await page.locator('.share-card').boundingBox();
    const clip = { x: 0, y: card.y - 30, width: 620, height: card.height + 60 };
    await page.screenshot({ path: 'docs/media/share-view.png', clip });
  },
};

const wanted = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(clips);
const browser = await launch();
// Two at a time, or the animations start dropping frames.
await Promise.all(
  [0, 1].map(async (n) => {
    for (let i = n; i < wanted.length; i += 2) {
      await clips[wanted[i]](browser).catch((e) => {
        process.exitCode = 1;
        console.error(wanted[i], e.message);
      });
    }
  }),
);
await browser.close();
