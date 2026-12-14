import type { HomeMotion } from "@/entities/docs";

/** The pace of each easing a cover may name; `soft` starts fast and settles slowly. */
const EASINGS = {
  soft: [0.22, 1, 0.36, 1],
  linear: "linear",
  easeIn: "easeIn",
  easeOut: "easeOut",
  easeInOut: "easeInOut",
} as const;

/** A part of the cover in place. */
export const HOME_SHOWN = { opacity: 1, x: 0, y: 0, scale: 1 } as const;

const PERCENT = 100;

/** Where a part of the cover starts its entrance from. */
export function homeHiddenState(motion: HomeMotion) {
  switch (motion.effect) {
    case "rise":
      return { opacity: 0, y: motion.distance };
    case "slide":
      return { opacity: 0, x: -motion.distance };
    case "zoom":
      return { opacity: 0, scale: Math.max(0, 1 - motion.distance / PERCENT) };
    case "fade":
      return { opacity: 0 };
  }
}

/** How a part enters; `order` is its place in the entrance, each one starting a little after the one before. */
export function homeEntranceTransition(motion: HomeMotion, order: number) {
  return { duration: motion.duration, delay: motion.delay + order * motion.stagger, ease: EASINGS[motion.ease] };
}

/** When a section enters as it reaches the screen. */
export function homeSectionViewport(motion: HomeMotion) {
  return { once: motion.once, amount: motion.amount };
}

/** How a call to action answers the pointer; nothing when the cover does not move. */
export function homeActionFeedback(motion: HomeMotion) {
  if (!motion.enabled) return {};
  return { whileHover: { y: -motion.hoverLift }, whileTap: { scale: motion.pressScale } };
}
