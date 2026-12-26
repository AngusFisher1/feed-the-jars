import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/inter';
import './styles/tokens.css';
import './styles.css';
import './themes/themes.css';
import { App } from './App';
import { IOS_APP, restoreSave } from './ios/app';
import { STORAGE_KEY } from './logic/storage';

const root = createRoot(document.getElementById('root')!);
const render = (node: ReactNode) => root.render(<StrictMode>{node}</StrictMode>);

// /kit renders every component in every state for comparing against the design exports.
// Dev server only: import.meta.env.DEV is false in builds, so the kit is never bundled.
if (import.meta.env.DEV && window.location.pathname.replace(/\/$/, '') === '/kit') {
  // /kit?picture=... draws one icon or social image, for scripts/make-images.mjs.
  const picture = new URLSearchParams(window.location.search).get('picture');
  if (picture) {
    void import('./kit/Pictures').then(({ Picture }) => render(<Picture name={picture} />));
  } else {
    void import('./kit/Kit').then(({ Kit }) => render(<Kit />));
  }
} else if (IOS_APP) {
  document.documentElement.dataset.app = 'ios';
  void restoreSave(STORAGE_KEY).then(() => render(<App />));
} else {
  render(<App />);
}

// Offline support for the built site; the iPhone app carries its own files. Without it (old browser, private window) the game still runs.
if (import.meta.env.PROD && !IOS_APP && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
  });
}
