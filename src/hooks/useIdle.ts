import { useEffect, useRef, useState } from 'react';
import { shouldNudge } from '../logic/progress';

export interface IdleState {
  /** Milliseconds since the last pointer or key input (updates once a second). */
  idleMs: number;
  /** Increments each time the still-unemployed nudge fires. */
  nudgeCount: number;
  /** True from a nudge until the next input. */
  nudging: boolean;
}

const INPUT_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

/** Tracks idle time and fires the nudge per the rules in logic/progress.ts. */
export function useIdle(remaining: number, dragging: boolean): IdleState {
  const [state, setState] = useState<IdleState>({ idleMs: 0, nudgeCount: 0, nudging: false });
  const lastInput = useRef(0);
  const lastNudge = useRef<number | null>(null);
  const live = useRef({ remaining, dragging });

  useEffect(() => {
    live.current = { remaining, dragging };
  }, [remaining, dragging]);

  useEffect(() => {
    lastInput.current = Date.now();
    const onInput = () => {
      lastInput.current = Date.now();
      setState((s) => (s.idleMs === 0 && !s.nudging ? s : { ...s, idleMs: 0, nudging: false }));
    };
    for (const e of INPUT_EVENTS) window.addEventListener(e, onInput, { passive: true });
    const timer = window.setInterval(() => {
      const now = Date.now();
      const fire = shouldNudge({
        now,
        lastInput: lastInput.current,
        lastNudge: lastNudge.current,
        ...live.current,
      });
      if (fire) lastNudge.current = now;
      setState((s) => ({
        idleMs: now - lastInput.current,
        nudgeCount: s.nudgeCount + (fire ? 1 : 0),
        nudging: fire || (s.nudging && live.current.remaining > 0),
      }));
    }, 1000);
    return () => {
      for (const e of INPUT_EVENTS) window.removeEventListener(e, onInput);
      window.clearInterval(timer);
    };
  }, []);

  return state;
}
