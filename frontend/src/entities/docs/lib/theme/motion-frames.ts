import type { ResolvedMotionFrame } from "../../model/types/theme-motion";
import { isRecord } from "../config/config-value-reader";
import { backgroundNumber } from "./background-values";

/** No movement is written with more frames than this. */
export const MAX_MOTION_FRAMES = 24;
/** The least a movement is made of: where it starts and where it goes. */
const MIN_FRAMES = 2;
/** How far a frame goes from the place of what moves, unless what moves says otherwise. */
const REACH = 200;

/** What a number of a frame stays within, and what it is when the frame says none: standing still in its place. */
export const MOTION_FRAME_BOUNDS = {
  at: { min: 0, max: 1, fallback: 0 },
  rotate: { min: -1080, max: 1080, fallback: 0 },
  scale: { min: 0, max: 8, fallback: 1 },
  opacity: { min: 0, max: 1, fallback: 1 },
} as const;

type FrameNumbers = Omit<ResolvedMotionFrame, "at">;

/** Where what moves is with no frame to move between: standing still in its place. */
const STILL: FrameNumbers = {
  x: 0,
  y: 0,
  rotate: MOTION_FRAME_BOUNDS.rotate.fallback,
  scale: MOTION_FRAME_BOUNDS.scale.fallback,
  opacity: MOTION_FRAME_BOUNDS.opacity.fallback,
};

/**
 * The frames a theme writes a movement with, in the order of their moments and
 * with every number they leave out. A list that is no movement, for it has not
 * two frames, gives none, and what it would move goes on as it does without it.
 */
export function resolveMotionFrames(value: unknown, reach: number = REACH): ResolvedMotionFrame[] {
  if (!Array.isArray(value)) return [];
  const written = value.filter(isRecord).slice(0, MAX_MOTION_FRAMES);
  if (written.length < MIN_FRAMES) return [];
  const place = { min: -reach, max: reach, fallback: 0 };
  return written
    .map((frame, position) => ({
      at: backgroundNumber(frame.at, { ...MOTION_FRAME_BOUNDS.at, fallback: position / (written.length - 1) }),
      x: backgroundNumber(frame.x, place),
      y: backgroundNumber(frame.y, place),
      rotate: backgroundNumber(frame.rotate, MOTION_FRAME_BOUNDS.rotate),
      scale: backgroundNumber(frame.scale, MOTION_FRAME_BOUNDS.scale),
      opacity: backgroundNumber(frame.opacity, MOTION_FRAME_BOUNDS.opacity),
    }))
    .sort((first, second) => first.at - second.at);
}

/** Where what moves is at a moment: between the frame before it and the one after, as far as the moment is, and on the nearest one outside them. */
export function frameAt(frames: readonly ResolvedMotionFrame[], moment: number): FrameNumbers {
  const nextIndex = frames.findIndex((frame) => frame.at >= moment);
  // After them all, the place is -1, which is the one of the last.
  const next = frames.at(nextIndex);
  if (!next) return STILL;
  const previous = nextIndex > 0 ? frames[nextIndex - 1] : next;
  const share = next.at === previous.at ? 0 : (moment - previous.at) / (next.at - previous.at);
  const between = (from: number, to: number): number => from + (to - from) * share;
  return {
    x: between(previous.x, next.x),
    y: between(previous.y, next.y),
    rotate: between(previous.rotate, next.rotate),
    scale: between(previous.scale, next.scale),
    opacity: between(previous.opacity, next.opacity),
  };
}
