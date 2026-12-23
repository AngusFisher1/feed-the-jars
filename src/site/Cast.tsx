import { useState } from 'react';
import type { CSSProperties } from 'react';
import { Bubble, Goblin } from '../components/Goblin';
import { TRIGGERS } from '../logic/reactions';
import type { LineCtx, Trigger } from '../logic/reactions';
import { THEMES, themeVars } from '../themes';
import { THEME_IDS } from '../themes/ids';
import type { ThemeId } from '../themes/ids';

const MOMENTS: { trigger: Trigger; label: string }[] = [
  { trigger: 'scandalized', label: 'Cats beat groceries' },
  { trigger: 'proud', label: 'Debt jar filled' },
  { trigger: 'facepalm', label: 'Too much fun money' },
  { trigger: 'nudge', label: 'You wandered off' },
  { trigger: 'victory', label: 'You hit $0.00' },
];
const CTX: LineCtx = { left: '$725.00', over: '$0.00', jar: 'Debt smash', noun: 'cat tax' };

/** Meet the characters. The whole band takes on the chosen one's colors. */
export function Cast() {
  const [id, setId] = useState<ThemeId>('goblin');
  const [moment, setMoment] = useState<Trigger>('scandalized');
  const theme = THEMES[id];
  const { mood, bubble } = TRIGGERS[moment];
  return (
    <div className="cast" style={themeVars(theme) as CSSProperties}>
      <div className="wrap">
        <div className="cast-stage">
          <Goblin mood={mood} size={340} theme={theme} decorative />
          <div className="cast-words">
            <h2>Someone's always watching your chips</h2>
            <div className="cast-line">
              <Bubble variant={bubble} live>
                {theme.lines[moment][0]!(CTX)}
              </Bubble>
            </div>
            <div className="moments" role="group" aria-label="What just happened">
              {MOMENTS.map((m) => (
                <button
                  key={m.trigger}
                  type="button"
                  aria-pressed={m.trigger === moment}
                  onClick={() => setMoment(m.trigger)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="cast-row" role="group" aria-label="Choose a character">
          {THEME_IDS.map((t) => (
            <button key={t} type="button" aria-pressed={t === id} onClick={() => setId(t)}>
              <Goblin mood="neutral" size={84} theme={THEMES[t]} decorative />
              {THEMES[t].name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
