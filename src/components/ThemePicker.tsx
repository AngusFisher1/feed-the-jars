import type { CSSProperties } from 'react';
import { THEMES } from '../themes';
import { THEME_IDS } from '../themes/ids';
import type { ThemeId } from '../themes/ids';
import { Dialog } from './Dialog';
import { Goblin } from './Goblin';

interface Props {
  value: ThemeId;
  onChange: (id: ThemeId) => void;
  onClose: () => void;
}

/** Pick a character. Tiles are radio buttons, so arrow keys work; a choice applies right away. */
export function ThemePicker({ value, onChange, onClose }: Props) {
  return (
    <Dialog title="Themes" onClose={onClose} className="theme-dialog">
      <div className="theme-grid" role="radiogroup" aria-label="Character">
        {THEME_IDS.map((id) => {
          const t = THEMES[id];
          const swatches = [
            t.surface.felt,
            t.character.body,
            t.character.ears,
            t.chip['1k'],
            t.chip.rest,
          ];
          return (
            <label
              key={id}
              className="theme-tile"
              style={
                {
                  '--tile-bg': t.surface.feltDeep,
                  '--tile-text': t.surface.cream,
                  '--tile-gold': t.chip.rest,
                } as CSSProperties
              }
            >
              <input
                type="radio"
                name="theme"
                className="visually-hidden"
                value={id}
                checked={value === id}
                onChange={() => onChange(id)}
              />
              <Goblin mood="neutral" size={104} theme={t} decorative />
              <span className="theme-name">{t.name}</span>
              <span className="theme-swatches" aria-hidden="true">
                {swatches.map((c, i) => (
                  <span key={i} style={{ background: c }} />
                ))}
              </span>
              <svg className="theme-check" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="12" fill={t.chip.rest} />
                <path
                  d="M7 12.5 L10.5 16 L17 8.5"
                  fill="none"
                  stroke={t.surface.chipInk}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </label>
          );
        })}
      </div>
    </Dialog>
  );
}
