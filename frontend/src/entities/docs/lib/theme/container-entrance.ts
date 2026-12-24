import { DEFAULT_HOME_MOTION, HOME_MOTION_EASINGS, HOME_MOTION_EFFECTS, type HomeMotionEasing, type HomeMotionEffect } from "../../model/types/home";
import type { ThemeTemplate } from "../../model/types";
import type { ResolvedMotionFrame, ThemeContainerMotion } from "../../model/types/theme-motion";
import { backgroundNumber, backgroundRecord } from "./background-values";
import { resolveMotionFrames } from "./motion-frames";

/** Pixels a container goes from its place at most. */
const REACH = 2000;
const PERCENT = 100;
const HASH_BASE = 36;
const HASH_STEP = 31;

/** What the entrance of the containers starts with, and what its numbers stay within. */
export const CONTAINER_MOTION_BOUNDS = {
  duration: { min: 0.05, max: 5, fallback: 0.6 },
  delay: { min: 0, max: 5, fallback: 0 },
  distance: { min: 0, max: 400, fallback: 24 },
} as const;

/** The pace of each easing as a stylesheet writes it. */
const EASINGS: Readonly<Record<HomeMotionEasing, string>> = {
  soft: "cubic-bezier(0.22, 1, 0.36, 1)",
  linear: "linear",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
};

export interface ContainerEntrance {
  /** The rule that says how the containers move, for a stylesheet of the page. */
  keyframes: string;
  /** The value of `animation` that plays it. */
  animation: string;
}

const choiceAmong = <Value extends string>(values: readonly Value[], value: unknown, fallback: Value): Value => values.find((known) => known === value) ?? fallback;

/** Where a container starts an effect from. */
function startOf(effect: HomeMotionEffect, distance: number): ResolvedMotionFrame {
  const hidden: ResolvedMotionFrame = { at: 0, x: 0, y: 0, rotate: 0, scale: 1, opacity: 0 };
  if (effect === "rise") return { ...hidden, y: distance };
  if (effect === "slide") return { ...hidden, x: -distance };
  return effect === "zoom" ? { ...hidden, scale: Math.max(0, 1 - distance / PERCENT) } : hidden;
}

const frameRule = ({ at, x, y, rotate, scale, opacity }: ResolvedMotionFrame): string =>
  `${at * PERCENT}% { opacity: ${opacity}; transform: translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale}); }`;

/** A short name for a text: the same for the same text. */
function shortName(text: string): string {
  let hash = 0;
  for (const sign of text) hash = (Math.imul(hash, HASH_STEP) + (sign.codePointAt(0) ?? 0)) >>> 0;
  return hash.toString(HASH_BASE);
}

/**
 * How the containers of a page enter with a theme, or null for one that has
 * them stand where they are. Every value is a number or one of a fixed set, so
 * nothing a theme writes reaches the stylesheet as it is written. The movement
 * is named after what it does: one that changes is another, and is played again.
 */
export function containerEntrance(theme: Pick<ThemeTemplate, "animations"> | undefined): ContainerEntrance | null {
  const motion: Partial<Record<keyof ThemeContainerMotion, unknown>> = backgroundRecord(theme?.animations?.containers);
  if (motion.enabled !== true) return null;
  const own = resolveMotionFrames(motion.frames, REACH);
  const effect = choiceAmong(HOME_MOTION_EFFECTS, motion.effect, DEFAULT_HOME_MOTION.effect);
  const frames = own.length > 0 ? own : [startOf(effect, backgroundNumber(motion.distance, CONTAINER_MOTION_BOUNDS.distance))];
  const rules = frames.map(frameRule).join(" ");
  const duration = backgroundNumber(motion.duration, CONTAINER_MOTION_BOUNDS.duration);
  const delay = backgroundNumber(motion.delay, CONTAINER_MOTION_BOUNDS.delay);
  const pace = `${duration}s ${EASINGS[choiceAmong(HOME_MOTION_EASINGS, motion.ease, DEFAULT_HOME_MOTION.ease)]} ${delay}s backwards`;
  const name = `container-entrance-${shortName(rules + pace)}`;
  return { keyframes: `@keyframes ${name} { ${rules} }`, animation: `${name} ${pace}` };
}
