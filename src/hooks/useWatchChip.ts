import { useEffect } from 'react';

/** Pupils move this far, in the characters' own units. */
const REACH = 2;

/** While a chip is being dragged, every character on screen looks at it. */
export function useWatchChip(dragging: boolean) {
  useEffect(() => {
    if (!dragging) return;
    const faces = [...document.querySelectorAll<SVGSVGElement>('.goblin-svg')];
    const look = (e: PointerEvent) => {
      for (const face of faces) {
        const box = face.getBoundingClientRect();
        const x = e.clientX - (box.left + box.width / 2);
        const y = e.clientY - (box.top + box.height * 0.45);
        const far = Math.hypot(x, y) || 1;
        face.style.setProperty('--look-x', `${((x / far) * REACH).toFixed(2)}px`);
        face.style.setProperty('--look-y', `${((y / far) * REACH).toFixed(2)}px`);
      }
    };
    window.addEventListener('pointermove', look);
    return () => {
      window.removeEventListener('pointermove', look);
      for (const face of faces) {
        face.style.removeProperty('--look-x');
        face.style.removeProperty('--look-y');
      }
    };
  }, [dragging]);
}
