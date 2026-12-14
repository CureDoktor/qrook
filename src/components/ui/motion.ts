// Emil Kowalski-style motion tokens: strong ease-out curves, short UI durations,
// never scale from 0, blur to mask imperfect crossfades.
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;
/** Plain CSS `ease` — for hover/colour changes and Sonner-style toasts. */
export const EASE = [0.25, 0.1, 0.25, 1] as const;

/** Shared UI durations (seconds). UI stays under 300ms; drawers/sheets/toasts are the exceptions. */
export const DUR = { press: 0.16, indicator: 0.2, ui: 0.24, toast: 0.4, drawer: 0.45 } as const;

/**
 * Non-uniform stagger (Emil Kowalski / choreograph): gaps shrink as the group goes on,
 * so it reads as a wave rather than a metronome. Capped so item 20 never waits 20x.
 * gaps: 70, 55, 45, 35, 30, 25ms… total for 6 items ≈ 235ms.
 */
export function waveDelay(i: number, base = 0.07, cap = 0.3) {
  let t = 0;
  for (let k = 0; k < i; k++) t += Math.max(0.025, base * Math.pow(0.8, k));
  return Math.min(t, cap);
}

/** Velocity-based dismissal for drag gestures: a flick is enough (Emil: > ~0.11px/ms). */
export function shouldDismiss(offset: number, velocity: number, size: number) {
  // Motion reports px/s; average flick speed of ~0.11px/ms over a short gesture peaks well above 300px/s.
  return (velocity > 300 && offset > 8) || offset > Math.min(140, size * 0.35);
}

export const pop = {
  initial: { opacity: 0, scale: 0.96, y: 6, filter: "blur(4px)" },
  animate: { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.24, ease: EASE_OUT } },
  exit: { opacity: 0, scale: 0.97, filter: "blur(2px)", transition: { duration: 0.15, ease: EASE_OUT } },
};

export const fadeUp = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE_OUT } },
};

export const stagger = (s = 0.06, d = 0) => ({ hidden: {}, show: { transition: { staggerChildren: s, delayChildren: d } } });
