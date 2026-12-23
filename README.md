<p align="center">
  <a href="https://angusfisher1.github.io/feed-the-jars/">
    <img src="docs/media/banner.png" alt="Feed the Jars: a budgeting game. Drag chips into jars until every dollar has a job." width="100%">
  </a>
</p>

<p align="center">
  <a href="https://github.com/AngusFisher1/feed-the-jars/actions/workflows/ci.yml"><img src="https://github.com/AngusFisher1/feed-the-jars/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="https://github.com/AngusFisher1/feed-the-jars/actions/workflows/deploy.yml"><img src="https://github.com/AngusFisher1/feed-the-jars/actions/workflows/deploy.yml/badge.svg" alt="Deploy status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-f2c94c" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/TypeScript-strict-2f6fd6" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/accounts-optional-0e3b2c" alt="Accounts optional">
</p>

<h3 align="center">
  <a href="https://angusfisher1.github.io/feed-the-jars/">Play it in your browser</a>
</h3>

<p align="center">
  Budgeting, but it's a game.<br>
  Grab a pile of take-home pay, drop chips into jars, and give every dollar a job<br>
  while a hungry little goblin judges your choices.
</p>

<p align="center">
  <img src="docs/media/hero.gif" alt="Dragging chips into Housing, Groceries, Bills, Debt and Cat tax jars, then finishing with the gold Rest chip. Confetti bursts and the goblin smiles." width="900">
</p>

---

## Why it exists

Spreadsheets are where budgets go to die. **Feed the Jars** turns the zero-based
budget, where every dollar gets assigned somewhere, into something you can
actually feel: a stack of casino chips, eight jars, and a goblin who won't calm
down until the pile hits **$0.00**.

It's built for couples, too. Split a household budget 50/50 and see what that
means for each partner, down to the cent.

## Features

| Feature                     | What it does                                                                                                      |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Drag, drop, done**        | Real drag and drop that works with a mouse _and_ on a phone. Prefer tapping? Tap a chip, then a jar's **Add**.    |
| **The Rest chip**           | A gold chip worth exactly what's left, to the cent. Finish any budget in one move.                                |
| **Two partners, one house** | Every Household chip splits 50/50 onto each partner's tab. The odd cent goes to Partner A.                        |
| **Couples mode**            | Take turns on one phone, guess each other's secret jars, and win together when you both sign the budget.          |
| **The Budget Goblin**       | Live commentary on your choices: proud, grudging, or deeply concerned about the cat budget.                       |
| **Share without exposing**  | One click copies a link with only _percentages_. Compare splits with friends, never income.                       |
| **Private by design**       | No account needed: pay amounts stay in your browser. No analytics. Sign in to share one budget with your partner. |
| **Undo anything**           | History shows who changed what, and each change can be undone on its own.                                         |
| **Payday history**          | Every finished payday keeps its split, so you can see whether savings is growing.                                 |
| **Works like an app**       | Add it to your home screen. It opens offline and syncs when you're back online.                                   |
| **Feels good**              | Chips bounce into jars, confetti fires at $0.00, optional sound. All motion turns off under _reduce motion_.      |
| **Accessible**              | Fully keyboard playable, screen-reader labels throughout, 44px touch targets, live goblin updates.                |

## How to play

1. **Set up your piles.** Name the two partners and enter take-home pay. Household
   defaults to A + B and Bonus checks match Household, or set your own.
2. **Pick a pool:** Household, Partner A, Partner B, or Bonus checks. Each keeps
   its own allocation.
3. **Feed the jars.** Drag the **$1K**, **$500**, **$100** and **$25** chips into
   Housing, Groceries, Cars + gas, Bills, Debt smash, Savings, Fun money, and Cat tax.
   A chip greys out when it's worth more than what's left.
4. **Finish with Rest.** The gold chip sweeps up every remaining cent.
5. **Undo** pulls the last chip you placed in a jar. **Dump the jars** clears the tab.
6. Hit **$0.00** and the goblin finally smiles.

## Built for two-income households

Chips added on the **Household** tab mirror half their value onto each partner's
tab, in the same jar. Mirrored chips show faded, so you can always tell what you
chose from what the household chose for you.

<p align="center">
  <img src="docs/media/mirror.gif" alt="Adding chips on Household, then switching to Partner A and Partner B, where faded half-value chips appear in the same jars." width="900">
</p>

- **Odd cents go to Partner A**, so the halves always add back up exactly.
- **Undo and reset on Household** also remove the mirrored halves.
- **Undo and reset on a partner tab** only touch chips placed directly there.
- If Household commits more than a partner brings home, their tab **goes
  negative**, shown in red, and the goblin will absolutely mention it.

## Couples mode

A budget talk, as a co-op game on one phone. Open **Couples mode** from the main screen.

1. Each partner secretly picks **two jars** that matter most to them this payday.
2. Take turns placing up to **three chips**, then pass the phone. Twice a game, you can swap one
   of your partner's chips into a different jar.
3. Your chips are your only hints. Put your **two hearts** on the jars you think your partner
   picked. Hearts can move until the reveal.
4. When the pile hits $0.00, the other player gets one final turn, then the picks are revealed.
5. **You win when you both sign.** Not happy yet? Change it together first.

The score is how many of the four secret jars you found as a team. It never depends on how much
money went where, and there's no beating your partner. The game uses its own jars, so your real
budget only changes if you win and choose to save it. Games stay on the device they're played on.

## Plays great on a phone

<table>
  <tr>
    <td width="40%" align="center">
      <img src="docs/media/mobile.gif" alt="On a phone: tapping chips to select them, then tapping a jar's Add button until the pool hits zero." width="320">
    </td>
    <td width="60%">
      <p>Jars reflow from a single row of eight on desktop, to 4×2 on tablets, to 2×4
      on phones.</p>
      <p>Drag works with touch, and the tap-to-select fallback means you never have to drag at
      all: tap a chip, tap <b>Add</b>.</p>
      <p>Everything saves automatically, so you can close the tab mid-budget and
      pick up right where you left off.</p>
    </td>
  </tr>
</table>

## Meet the Budget Goblin

It's hungry until every dollar is placed, then it smiles. Here's what sets it
off, in priority order:

| When...                                      | The goblin...                                   |
| -------------------------------------------- | ----------------------------------------------- |
| Nothing's placed yet                         | demands jobs for these dollars                  |
| You're over budget                           | tells you exactly how far into the red you went |
| Everything's placed, savings + debt ≥ 20%    | is proud enough to eat a receipt                |
| Everything's placed, fun money beats savings | will allow it. This once.                       |
| Everything's placed, otherwise               | is fine. Totally fine.                          |
| The cats outspend the groceries              | admires your bold household strategy            |
| Fun money is over 30%                        | respects the chaos                              |
| Housing is over 35%                          | makes house-poor goblin noises                  |
| You're paying debt but saving nothing        | suggests a chip for the next surprise bill      |
| Less than $25 is left                        | points you to the Rest chip                     |
| Anything else                                | reminds you what's still unemployed             |

## Pick your character

Not a goblin person? Open **Themes** and choose an astronaut, dragon, robot, yeti,
bee or octopus. Each one has its own 12 expressions, its own lines, and its own
colors, chips, jar lids and confetti. The rules, jars and badges stay the same. Your
pick is saved on your device.

## Share your split, not your salary

**Share my split** copies a link like:

```
https://angusfisher1.github.io/feed-the-jars/?split=v1-357-112-61-143-102-153-51-21
```

It encodes **only the percentage per jar** (to a tenth of a percent). No dollar
amounts, no names. Whoever opens it gets a read-only view of your split and a
**Play** button to try their own.

<p align="center">
  <img src="docs/media/share-view.png" alt="The shared split view: a stacked bar and a list of percentages per jar, with a Play button." width="520">
</p>

## Privacy

- **Without an account, your pay stays on your device.** Pay amounts, partner names and jar
  contents are saved in your browser's `localStorage` and are never sent anywhere.
- **Accounts are optional, and they're for sharing.** Sign in (emailed code, no password) and you
  get a household: one shared budget. Invite your partner with a one-time code; they sign in
  with their own email and you both see and edit the same numbers. A household's pay amounts,
  partner names, jars, badges and check-ins are stored in the project's Supabase database, and
  row level security means only that household's members can read them. Sound, the tab you're
  on and the tour stay on each device.
- **You can delete it.** Settings → Delete my account removes your account. The last person to
  leave a household takes its data with them. Numbers on your device stay.
- **No analytics, no trackers.** Fonts are self-hosted. The sign-in code only runs if you
  sign in.
- **Share links carry percentages only.**
- The built-in amounts are samples. Please don't commit real salary data.

### Accounts on your own fork

Sync runs on [Supabase](https://supabase.com) (Postgres, auth and realtime) straight from the static site.
To point a fork at your own project:

1. Create a Supabase project, then run the files in [`supabase/migrations`](supabase/migrations)
   in order in its **SQL Editor**. The last one creates `households` and `household_members`
   with row level security, so players only ever see their own household. Every write goes
   through a few database functions, which also handle invite codes and live updates.
2. In **Authentication → URL Configuration**, set the Site URL to your Pages URL and add it plus
   `http://localhost:5173/**` to the redirect URLs.
3. In **Authentication → Emails**, add `Your code is {{ .Token }}` to both the **Magic Link** and
   **Confirm signup** templates. Codes work in installed apps and any browser; the link only
   works in the browser that asked for it.
4. Put your project URL and **publishable** key in [`src/sync/client.ts`](src/sync/client.ts).
   That key is public by design. Never ship a secret or `service_role` key.

Supabase's built-in email sender is rate-limited to a few emails an hour, which suits a hobby
project. Add your own SMTP provider in the dashboard for more.

## Tech

| Layer           | Choice                                                            |
| --------------- | ----------------------------------------------------------------- |
| **App**         | React 19, TypeScript (strict), Vite                               |
| **Drag & drop** | [dnd-kit](https://dndkit.com), pointer events for mouse and touch |
| **Tests**       | Vitest, covering all game rules                                   |
| **Quality**     | ESLint, Prettier, GitHub Actions on every PR                      |
| **Hosting**     | GitHub Pages, deployed on every push to `main`                    |

Money is **always integer cents**, never floats. The game rules live in
`src/logic` as pure functions with no React, so they're easy to read and easy to
test:

```ts
addChip(state, setup, 'household', 'groceries', '500'); // adds $500, plus $250 to each partner
undoJar(state, 'partnerA', 'housing'); // only removes Partner A's own chips
goblinQuip(summarize(state, setup, 'household')); // { id: 'doneProud', mood: 'happy', text: '...' }
```

## Run it locally

Requires Node 20 or newer.

```sh
git clone https://github.com/AngusFisher1/feed-the-jars.git
cd feed-the-jars
npm install
npm run dev
```

Then open http://localhost:5173.

| Script            | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server with hot reload |
| `npm test`        | Run the test suite                   |
| `npm run lint`    | ESLint plus a Prettier check         |
| `npm run format`  | Format everything with Prettier      |
| `npm run build`   | Type-check and build to `dist/`      |
| `npm run preview` | Serve the production build           |

### Project layout

```
src/
├── logic/           Pure game rules (no React), each with tests
│   ├── money.ts       integer-cent parsing and formatting
│   ├── config.ts      pools, jars, chips, sample setup
│   ├── game.ts        add, mirror, undo, reset, totals
│   ├── reactions.ts   the Budget Goblin's reaction engine
│   ├── badges.ts      the 12 badges as pure predicates
│   ├── streaks.ts     paycheck streaks and the payday reminder
│   ├── share.ts       percentage-only share links
│   └── storage.ts     versioned, validated localStorage
├── sync/            Optional accounts: Supabase client, household merge, sync hook
├── themes/          The other six characters: art, lines and colors, one folder each
├── components/      Game, Jar, Chip, Goblin, Meter, Celebration, TrophyCase, Onboarding, ...
├── styles/          design tokens (CSS + typed mirror)
├── kit/             dev-only /kit gallery of every component state
└── audio.ts         tiny synthesized sound effects (off by default)
```

### Deploy your own

Fork it, then in your fork go to **Settings → Pages → Source** and choose
**GitHub Actions**. Every push to `main` builds and deploys. If you rename the
repo, update `base` in `vite.config.ts` to match.

## Contributing

Issues and pull requests are welcome. Please run `npm run lint` and `npm test`
before opening a PR (CI runs both). Game-rule changes belong in `src/logic` with
a test alongside.

## License

[MIT](LICENSE). Have fun, feed responsibly.
