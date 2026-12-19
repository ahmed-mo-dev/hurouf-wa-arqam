/**
 * Tiny sound effects built with the Web Audio API.
 *
 * Nothing here is a voice: these are chimes and clicks that give the lesson
 * feedback the moment a child taps. A real recorded voice is the parent's to
 * add later, and it plays through an <audio> element, never through this file.
 */

type AudioCtor = typeof AudioContext;

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
  const AC = w.AudioContext ?? w.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    try {
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Call once from a real tap so a phone lets us make sound afterwards. */
export function unlockSound() {
  getCtx();
}

function note(
  freq: number,
  at: number,
  dur: number,
  opts: { type?: OscillatorType; gain?: number } = {},
) {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + at;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(opts.gain ?? 0.1, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.04);
}

export const sfx = {
  tap() {
    note(760, 0, 0.07, { type: 'triangle', gain: 0.07 });
  },
  pop() {
    note(520, 0, 0.1, { type: 'triangle', gain: 0.09 });
    note(780, 0.05, 0.1, { type: 'triangle', gain: 0.06 });
  },
  correct() {
    note(659.25, 0, 0.16, { type: 'triangle', gain: 0.1 });
    note(987.77, 0.09, 0.22, { type: 'triangle', gain: 0.09 });
  },
  wrong() {
    note(233.08, 0, 0.16, { type: 'sine', gain: 0.09 });
    note(196, 0.1, 0.22, { type: 'sine', gain: 0.08 });
  },
  win() {
    const seq = [523.25, 659.25, 783.99, 1046.5];
    seq.forEach((f, i) => note(f, i * 0.1, 0.3, { type: 'triangle', gain: 0.09 }));
    note(1318.5, 0.42, 0.45, { type: 'sine', gain: 0.07 });
  },
};
