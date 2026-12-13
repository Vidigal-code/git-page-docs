"use client";

import type { CSSProperties, ReactNode } from "react";
import { m } from "motion/react";
import { HOME_ENTRANCE, HOME_SECTION_VIEWPORT } from "../../model/home-motion";

const HIDDEN = { opacity: 0, y: HOME_ENTRANCE.risePx };
const SHOWN = { opacity: 1, y: 0 };

interface RevealProps {
  /** Place in the entrance: each part starts a little after the one before. */
  order?: number;
  animated: boolean;
  /** Enters when it reaches the screen, in place of when the cover is shown: for what is below the first screen. */
  whenInView?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** Fades and lifts one part of the cover into place. */
export function Reveal({ order = 0, animated, whenInView = false, className, style, children }: Readonly<RevealProps>) {
  const entrance = whenInView ? { whileInView: SHOWN, viewport: HOME_SECTION_VIEWPORT } : { animate: SHOWN };
  return (
    <m.div
      className={className}
      style={style}
      initial={animated ? HIDDEN : false}
      {...entrance}
      transition={{ duration: HOME_ENTRANCE.durationS, delay: order * HOME_ENTRANCE.staggerS, ease: HOME_ENTRANCE.ease }}
    >
      {children}
    </m.div>
  );
}
