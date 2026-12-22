import { useCallback, useEffect, useRef, useState } from 'react';
import { OLD_SYNC_KEY, loadSaved, save } from '../logic/storage';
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
  const latest = useCallback(() => ref.current, []);
  const update = useCallback<Update>((fn) => {
    ref.current = fn(ref.current);
    setData(ref.current);
  }, []);

  useEffect(() => {
    save(data);
    try {
      localStorage.removeItem(OLD_SYNC_KEY);
    } catch {
      // Storage blocked; nothing to tidy.
    }
  }, [data]);
  return [data, update, latest];
}
