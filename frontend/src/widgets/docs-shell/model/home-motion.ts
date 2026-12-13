/** Motion tuning of the cover: every animated value lives here, so the component stays declarative. */

/** Each part of the cover fades and rises into place, one shortly after the other. */
export const HOME_ENTRANCE = {
  risePx: 12,
  durationS: 0.45,
  staggerS: 0.08,
  /** Soft ease-out: fast start, long settle. */
  ease: [0.22, 1, 0.36, 1],
} as const;

/** Hover and press feedback of the calls to action. */
export const HOME_ACTION_FEEDBACK = {
  hoverLiftPx: -2,
  pressScale: 0.97,
} as const;

/** A section enters once, when this much of it is on the screen. */
export const HOME_SECTION_VIEWPORT = {
  once: true,
  amount: 0.15,
} as const;
