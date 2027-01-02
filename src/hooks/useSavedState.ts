import { useCallback, useEffect, useRef, useState } from 'react';
import { OLD_SYNC_KEY, STORAGE_KEY, loadSaved, parseSaved, save } from '../logic/storage';
import type { SavedData } from '../logic/storage';
import { mergeTabs, sameSave } from '../sync/tabs';

export type Update = (fn: (d: SavedData) => SavedData) => void;

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // Storage blocked; there's no other tab to hear from either.
  }
}

/**
 * App state that survives a refresh. localStorage is the source of truth; see sync/ for accounts.
 *
 * `latest()` is always current, even between an update and the next render, so sync can read,
 * merge and write back without missing a chip that landed in between.
 */
export function useSavedState(): readonly [SavedData, Update, () => SavedData] {
  const [data, setData] = useState<SavedData>(() => loadSaved());
  const ref = useRef(data);
  /** The save as this tab last wrote or read it. Anything else in storage is another tab's. */
  const [firstRaw] = useState(readRaw);
  const seen = useRef(firstRaw);
  const latest = useCallback(() => ref.current, []);
  const update = useCallback<Update>((fn) => {
    ref.current = fn(ref.current);
    setData(ref.current);
  }, []);

  /** Bring in anything another tab saved. True when this tab now has something it doesn't. */
  const catchUp = useCallback((): boolean => {
    const raw = readRaw();
    if (raw === null || raw === seen.current) return true;
    const theirs = parseSaved(raw);
    const merged = mergeTabs(ref.current, theirs, parseSaved(seen.current));
    seen.current = raw;
    if (!sameSave(merged, ref.current)) {
      ref.current = merged;
      setData(merged);
    }
    return !sameSave(merged, theirs);
  }, []);

  const write = useCallback(() => {
    // Without this, the last tab to save would wipe the other one's chips.
    if (!catchUp()) return;
    save(ref.current);
    seen.current = readRaw();
  }, [catchUp]);

  // Browsers can hold back storage events for a sleeping tab, so check again when it wakes.
  useEffect(() => {
    const check = () => {
      if (readRaw() !== null) write();
    };
    window.addEventListener('storage', check);
    window.addEventListener('pageshow', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.removeEventListener('storage', check);
      window.removeEventListener('pageshow', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [write]);

  useEffect(() => {
    write();
    try {
      localStorage.removeItem(OLD_SYNC_KEY);
    } catch {
      // Storage blocked; nothing to tidy.
    }
  }, [data, write]);
  return [data, update, latest];
}
