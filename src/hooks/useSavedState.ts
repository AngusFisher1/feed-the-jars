import { useEffect, useState } from 'react';
import { loadSaved, save } from '../logic/storage';
import type { SavedData } from '../logic/storage';

/** App state that survives a refresh (localStorage only, never a server). */
export function useSavedState() {
  const [data, setData] = useState<SavedData>(() => loadSaved());
  useEffect(() => {
    save(data);
  }, [data]);
  return [data, setData] as const;
}
