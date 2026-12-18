# Feed the Jars

A playful budgeting game. You start with a pile of take-home pay and drag poker
chips into jars until every dollar has a job, while the Budget Goblin heckles you.

**Play it:** https://YOUR-GITHUB-USERNAME.github.io/feed-the-jars/

![Screenshot of Feed the Jars](docs/screenshot-placeholder.svg)

> Screenshot placeholder: replace it with `docs/screenshot.png` (use the sample numbers, never real pay).

## How to play

1. **Set up your piles.** Name the two partners and enter take-home amounts. The
   defaults are sample numbers (Partner A $5,000, Partner B $4,800). Household is
   A + B and Bonus checks match Household unless you untick those boxes.
2. **Pick a pool** from the tabs: Household, each partner, or Bonus checks. Each
   pool keeps its own allocation.
3. **Feed the jars.** Drag a chip ($1K, $500, $100, $25, or the gold **Rest** chip,
   worth exactly what's left) into a jar. On a phone, or with a keyboard, tap or
   press Enter on a chip to select it, then press a jar's **Add** button.
4. **Household splits 50/50.** Every Household chip also adds half its value to
   the same jar on each partner's tab (the odd cent goes to Partner A). Those
   mirrored chips look faded. A partner tab can go negative if Household commits
   more than that partner brings in; the goblin will let you know.
5. **Undo** takes the last chip you placed in a jar on that tab. **Dump the jars**
   clears the tab. On Household, both also remove the mirrored halves.
6. Get the pool to **$0.00** and the goblin finally smiles.
7. **Share my split** copies a link with only the percentage per jar, never
   dollar amounts, so friends can compare without seeing anyone's income.

## Privacy

- No backend, no accounts, no analytics, no third-party requests (fonts are
  self-hosted).
- Your setup and progress are saved only in your browser's `localStorage`.
- Share links contain percentages only.
- Don't commit real salary data to this repo: the defaults are samples.

## Local development

Requires Node 20+.

```sh
npm install
npm run dev       # start the dev server at http://localhost:5173
npm test          # run the Vitest suite
npm run lint      # ESLint + Prettier check
npm run format    # apply Prettier
npm run build     # type-check and build to dist/
npm run preview   # serve the production build
```

## Project layout

```
src/
  logic/        pure game rules, no React: money, config, game, quips, share, storage (+ tests)
  components/   React UI: Game, Jar, Chip, Goblin, SplitBar, SetupScreen, ShareView, Confetti
  hooks/        persistence and reduced-motion hooks
  audio.ts      tiny Web Audio sound effects (off by default)
```

All money is stored as integer cents. The rules (allocation, mirroring, undo,
reset, goblin quips, share encoding) live in `src/logic` as pure functions and
are covered by tests.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and
publishes `dist/` to GitHub Pages. In the repo settings, set **Pages > Source**
to **GitHub Actions**. Vite's `base` is `/feed-the-jars/` in `vite.config.ts`;
change it if you rename the repo.

Pull requests run lint, tests and a build in `.github/workflows/ci.yml`.

## License

[MIT](LICENSE)
