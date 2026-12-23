import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/inter';
import '../styles/tokens.css';
import '../styles.css';
import './site.css';
import { Goblin } from '../components/Goblin';
import type { GoblinMood } from '../components/Goblin';
import { Cast } from './Cast';
import { Mark } from '../art/Mark';
import { Couch } from './Couch';
import { Demo } from './Demo';
import { Ending } from './Ending';
import { Cat, Drawer, Receipt, StrayChip, Tail } from './Extras';
import { Guess } from './Guess';
import { Split } from './Split';
import { StepPicture } from './Steps';

/*
 * The marketing page. Its words are plain HTML in welcome/index.html, so they show without
 * scripts; this fills in the game's own art and the parts you can play with.
 */
function mount(el: Element | null, node: ReactNode) {
  if (el) createRoot(el).render(<StrictMode>{node}</StrictMode>);
}

mount(document.getElementById('mark'), <Mark />);
mount(document.getElementById('demo'), <Demo />);
mount(document.getElementById('split'), <Split />);
mount(document.getElementById('guess'), <Guess />);
mount(document.getElementById('cast'), <Cast />);
mount(document.getElementById('couch'), <Couch />);
mount(document.getElementById('drawer'), <Drawer />);
mount(document.getElementById('cat'), <Cat />);
mount(document.getElementById('stray'), <StrayChip />);
mount(document.getElementById('tail'), <Tail />);
mount(document.getElementById('receipt'), <Receipt />);
mount(document.getElementById('ending'), <Ending />);

for (const el of document.querySelectorAll<HTMLElement>('[data-face]')) {
  mount(
    el,
    <Goblin mood={el.dataset.face as GoblinMood} size={Number(el.dataset.size)} decorative />,
  );
}
for (const el of document.querySelectorAll<HTMLElement>('[data-step]')) {
  mount(el, <StepPicture name={el.dataset.step!} />);
}
