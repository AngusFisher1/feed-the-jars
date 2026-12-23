import { JARS } from '../logic/config';
import type { JarId } from '../logic/config';

/** A sample $5,000 payday, in whole dollars. */
const SAMPLE: Record<JarId, number> = {
  housing: 1500,
  groceries: 550,
  cars: 400,
  bills: 600,
  debt: 500,
  savings: 800,
  fun: 450,
  cats: 200,
};
const TOTAL = Object.values(SAMPLE).reduce((a, b) => a + b, 0);

/** The pile, laid out as the jars it went into. */
export function Split() {
  return (
    <figure className="split">
      <ul>
        {JARS.map((j) => (
          <li key={j.id} style={{ background: j.color, flexGrow: SAMPLE[j.id] }}>
            <span>{j.name}</span>
            <b>${SAMPLE[j.id].toLocaleString('en-US')}</b>
          </li>
        ))}
      </ul>
      <figcaption>
        A sample ${TOTAL.toLocaleString('en-US')} payday. Every dollar is somewhere on purpose, even
        the cats'.
      </figcaption>
    </figure>
  );
}
