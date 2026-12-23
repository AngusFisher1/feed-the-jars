import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/inter';
import '../styles/tokens.css';
import '../styles.css';
import './site.css';
import { ChipView } from '../components/Chip';
import { Goblin } from '../components/Goblin';
import type { GoblinMood } from '../components/Goblin';
import { chipDef } from '../logic/config';
import type { ChipKind } from '../logic/config';
import { Cast } from './Cast';
import { Demo } from './Demo';
import { Guess } from './Guess';
import { Split } from './Split';

/*
 * The marketing page. Its words are plain HTML in welcome/index.html, so they show without
 * scripts; this fills in the game's own art and the parts you can play with.
 */
function mount(el: Element | null, node: ReactNode) {
  if (el) createRoot(el).render(<StrictMode>{node}</StrictMode>);
}

mount(document.getElementById('demo'), <Demo />);
mount(document.getElementById('split'), <Split />);
mount(document.getElementById('guess'), <Guess />);
mount(document.getElementById('cast'), <Cast />);

for (const el of document.querySelectorAll<HTMLElement>('[data-face]')) {
  mount(
    el,
    <Goblin mood={el.dataset.face as GoblinMood} size={Number(el.dataset.size)} decorative />,
  );
}
for (const el of document.querySelectorAll<HTMLElement>('.steps [data-chip]')) {
  mount(el, <ChipView def={chipDef(el.dataset.chip as ChipKind)} size={84} />);
}
