import type { GoblinMood } from '../logic/quips';

/** The Budget Goblin: hungry (frown + fangs) until every dollar is placed. */
export function GoblinFace({ mood, size = 92 }: { mood: GoblinMood; size?: number }) {
  const happy = mood === 'happy';
  return (
    <svg width={size} height={size} viewBox="0 0 92 92" aria-hidden="true" className="goblin-face">
      <path d="M14 30 L4 14 L26 24 Z" fill="#7cb342" />
      <path d="M78 30 L88 14 L66 24 Z" fill="#7cb342" />
      <ellipse cx="46" cy="50" rx="34" ry="32" fill="#8bc34a" />
      <ellipse cx="46" cy="58" rx="22" ry="16" fill="#9ccc65" />
      <circle cx="33" cy="42" r="9" fill="#fffdf5" />
      <circle cx="59" cy="42" r="9" fill="#fffdf5" />
      {happy ? (
        <>
          <circle cx="33" cy="43" r="4" fill="#1b1b1b" />
          <circle cx="59" cy="43" r="4" fill="#1b1b1b" />
          <path
            d="M30 60 Q46 76 62 60"
            stroke="#1b1b1b"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="36" cy="43" r="4" fill="#1b1b1b" />
          <circle cx="56" cy="43" r="4" fill="#1b1b1b" />
          {mood === 'angry' && (
            <>
              <path d="M24 30 L40 35" stroke="#1b1b1b" strokeWidth="4" strokeLinecap="round" />
              <path d="M68 30 L52 35" stroke="#1b1b1b" strokeWidth="4" strokeLinecap="round" />
            </>
          )}
          <path
            d="M32 66 Q46 58 60 66"
            stroke="#1b1b1b"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M38 63 L40 69 L43 62.5 Z" fill="#fffdf5" />
          <path d="M50 62.5 L53 69 L55 63 Z" fill="#fffdf5" />
        </>
      )}
    </svg>
  );
}

export function GoblinPanel({ mood, text }: { mood: GoblinMood; text: string }) {
  return (
    <section className="panel goblin" aria-label="The Budget Goblin">
      <GoblinFace mood={mood} />
      <div className="goblin-talk">
        <div className="eyebrow">The Budget Goblin says</div>
        <p className="bubble" aria-live="polite">
          {text}
        </p>
      </div>
    </section>
  );
}
