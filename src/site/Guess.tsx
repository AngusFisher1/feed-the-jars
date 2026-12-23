import { useState } from 'react';
import { HeartIcon } from '../components/CouplesTable';
import { JarGlass } from '../components/Jar';
import { chipDef, JARS } from '../logic/config';
import type { ChipKind, JarId } from '../logic/config';
import { formatCentsShort } from '../logic/money';
import { layOut } from '../logic/pile';

/** Tells the couch scene how the guess went: how many were right, or null for a new game. */
export const GUESSED = 'feed-the-jars:guessed';
const tell = (found: number | null) =>
  window.dispatchEvent(new CustomEvent(GUESSED, { detail: found }));

/** What the made-up partner did with their turns, and the two jars they secretly picked. */
const CLUES: { jar: JarId; chips: ChipKind[] }[] = [
  { jar: 'housing', chips: ['1k'] },
  { jar: 'groceries', chips: ['500'] },
  { jar: 'debt', chips: ['100', '100'] },
  { jar: 'savings', chips: ['500', '500', '100'] },
  { jar: 'fun', chips: ['100'] },
  { jar: 'cats', chips: ['500', '25'] },
];
const SECRET: JarId[] = ['savings', 'cats'];

const VERDICTS = [
  'Not a one. Time for a proper chat.',
  'One of two. You know them pretty well.',
  'Both of them. Are you two married?',
];
const HEARTS = 2;

/** Couples mode in miniature: read the chips, place two hearts, see how well you did. */
export function Guess() {
  const [hearts, setHearts] = useState<JarId[]>([]);
  const [open, setOpen] = useState(false);
  const found = hearts.filter((h) => SECRET.includes(h)).length;
  return (
    <section className="guess" aria-label="Try couples mode">
      <h3>Your partner picked two secret jars. Which ones?</h3>
      <p>Here's where they put their chips. Tap two jars.</p>
      <div className="guess-jars">
        {CLUES.map(({ jar, chips }) => {
          const def = JARS.find((j) => j.id === jar)!;
          const on = hearts.includes(jar);
          const total = chips.reduce((s, c) => s + (chipDef(c).value ?? 0), 0);
          return (
            <button
              key={jar}
              type="button"
              aria-pressed={on}
              data-secret={(open && SECRET.includes(jar)) || undefined}
              disabled={open || (!on && hearts.length === HEARTS)}
              onClick={() => setHearts((h) => (on ? h.filter((x) => x !== jar) : [...h, jar]))}
            >
              <span className="guess-name">{def.name}</span>
              <span className="guess-glass">
                <JarGlass
                  jar={def}
                  stage="q2"
                  glow={open && SECRET.includes(jar)}
                  pieces={layOut(chips.map((kind, id) => ({ id, kind }))).pieces}
                />
                {on && (
                  <span className="guess-sticker">
                    <HeartIcon />
                  </span>
                )}
              </span>
              <span className="guess-foot">{formatCentsShort(total)}</span>
              {open && SECRET.includes(jar) && <span className="guess-tag">Their pick</span>}
            </button>
          );
        })}
      </div>
      <div className="guess-end">
        <p role="status">
          {open ? (
            <>
              <b>{VERDICTS[found]}</b> The real game ends here too, with something worth asking: why
              Cat tax this time?
            </>
          ) : (
            `${HEARTS - hearts.length} ${hearts.length === 1 ? 'heart' : 'hearts'} left to place.`
          )}
        </p>
        {open ? (
          <button
            type="button"
            className="cta cta-quiet"
            onClick={() => {
              setHearts([]);
              setOpen(false);
              tell(null);
            }}
          >
            Guess again
          </button>
        ) : (
          <button
            type="button"
            className="cta"
            disabled={hearts.length !== HEARTS}
            onClick={() => {
              setOpen(true);
              tell(found);
            }}
          >
            Reveal their picks
          </button>
        )}
      </div>
    </section>
  );
}
