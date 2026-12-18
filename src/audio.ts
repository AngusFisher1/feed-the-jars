// Tiny synthesized sounds via Web Audio: no audio files, nothing fetched.
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(
  freq: number,
  start: number,
  dur: number,
  gain = 0.12,
  type: OscillatorType = 'triangle',
) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** Two quick high clicks, like chips landing on each other. */
export function playClink() {
  tone(2200, 0, 0.06, 0.08, 'square');
  tone(3100, 0.04, 0.08, 0.06, 'triangle');
}

export function playUndo() {
  tone(520, 0, 0.1, 0.08, 'sine');
}

/** A little rising arpeggio for hitting $0.00. */
export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, 0.1));
}
