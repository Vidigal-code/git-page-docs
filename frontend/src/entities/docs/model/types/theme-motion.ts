import type { HomeMotionEasing, HomeMotionEffect } from "./home";

/** One moment of a movement a theme writes by hand: where a thing is then, and how it looks. */
export interface MotionFrame {
  /** The moment, as a share of the whole movement from 0 to 1. Frames that say none are spread evenly. */
  at?: number;
  /** How far from its place it is: a share of the width of the screen in the background, pixels for a container. */
  x?: number;
  /** The same downwards, by the height of the screen in the background. */
  y?: number;
  /** Degrees it is turned. */
  rotate?: number;
  /** Its size, where 1 is its own. */
  scale?: number;
  /** From 0, unseen, to 1. */
  opacity?: number;
}

export type ResolvedMotionFrame = Required<MotionFrame>;

/** How the containers of a page enter when the page opens. */
export interface ThemeContainerMotion {
  enabled?: boolean;
  effect?: HomeMotionEffect;
  /** Seconds the entrance lasts. */
  duration?: number;
  /** Seconds before it starts. */
  delay?: number;
  /** How far a container travels: pixels for `rise` and `slide`, percent of its size for `zoom`. */
  distance?: number;
  ease?: HomeMotionEasing;
  /** A movement written by hand, in place of the effect. It ends where the container stands. */
  frames?: MotionFrame[];
}
