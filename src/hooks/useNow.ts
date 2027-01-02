import { useEffect, useState } from 'react';
import { toDay } from '../logic/streaks';

/**
 * The date, checked again whenever the game comes back into view. An app or an installed page can
 * sit in the background for days, and a payday finished then belongs to the day it is now.
 */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      setNow((then) => {
        const date = new Date();
        return toDay(date) === toDay(then) ? then : date;
      });
    };
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', check);
    return () => {
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pageshow', check);
    };
  }, []);
  return now;
}
