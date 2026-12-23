import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

/** Whether an element is in view. `id` changes when React swaps the element for a new one. */
export function useOnScreen(ref: RefObject<Element | null>, id: string): boolean {
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const watcher = new IntersectionObserver((seen) => setOnScreen(seen.at(-1)!.isIntersecting));
    watcher.observe(el);
    return () => watcher.disconnect();
  }, [ref, id]);
  return onScreen;
}
