import { rectIntersection } from '@dnd-kit/core';
import type { CollisionDetection } from '@dnd-kit/core';

/** On phones the chips sit over the page. Letting go there cancels, even with a jar underneath. */
export const overJars: CollisionDetection = (args) => {
  const tray = document.querySelector('.chip-tray')?.getBoundingClientRect();
  const at = args.pointerCoordinates;
  return tray &&
    at &&
    at.y >= tray.top &&
    at.y <= tray.bottom &&
    at.x >= tray.left &&
    at.x <= tray.right
    ? []
    : rectIntersection(args);
};
