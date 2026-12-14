// Emil Kowalski-style motion tokens: strong ease-out curves, short UI durations,
// never scale from 0, blur to mask imperfect crossfades.
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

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
