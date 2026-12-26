import { useCallback, useEffect, useRef, useState } from 'react';
import { OLD_SYNC_KEY, loadSaved, save, savedTheme } from '../logic/storage';
import type { SavedData } from '../logic/storage';

export type Update = (fn: (d: SavedData) => SavedData) => void;

/**
 * App state that survives a refresh. localStorage is the source of truth; see sync/ for accounts.
 *
 * `latest()` is always current, even between an update and the next render, so sync can read,
 * merge and write back without missing a chip that landed in between.
 */
export function useSavedState(): readonly [SavedData, Update, () => SavedData] {
  const [data, setData] = useState<SavedData>(() => loadSaved());
  const ref = useRef(data);
  const adopted = useRef<SavedData | null>(null);
  const latest = useCallback(() => ref.current, []);
  const update = useCallback<Update>((fn) => {
    ref.current = fn(ref.current);
    setData(ref.current);
  }, []);

  // A character picked in another tab shows here too. Otherwise this tab's next save would
  // quietly put the old one back. Browsers can hold back storage events for a sleeping tab, so
  // check again when it wakes.
  useEffect(() => {
    const adopt = () => {
      const theme = savedTheme();
      if (!theme || theme === ref.current.theme) return;
      ref.current = { ...ref.current, theme };
      adopted.current = ref.current;
      setData(ref.current);
    };
    window.addEventListener('storage', adopt);
    window.addEventListener('pageshow', adopt);
    document.addEventListener('visibilitychange', adopt);
    return () => {
      window.removeEventListener('storage', adopt);
      window.removeEventListener('pageshow', adopt);
      document.removeEventListener('visibilitychange', adopt);
    };
  }, []);

  useEffect(() => {
    // Already in storage, next to the other tab's chips. Saving now would overwrite those.
    if (data === adopted.current) return;
    save(data);
    try {
      localStorage.removeItem(OLD_SYNC_KEY);
    } catch {
      // Storage blocked; nothing to tidy.
    }
  }, [data]);
  return [data, update, latest];
}
