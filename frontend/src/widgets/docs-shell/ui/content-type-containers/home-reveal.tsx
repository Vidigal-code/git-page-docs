"use client";

import type { CSSProperties, ReactNode } from "react";
import { m } from "motion/react";
import type { HomeMotion } from "@/entities/docs";
import { HOME_SHOWN, homeEntranceTransition, homeHiddenState, homeSectionViewport } from "../../model/home-motion";

interface RevealProps {
  /** Place in the entrance: each part starts a little after the one before. */
  order?: number;
  motion: HomeMotion;
  /** Enters when it reaches the screen, in place of when the cover is shown: for what is below the first screen. */
  whenInView?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** Brings one part of the cover into place, the way its motion says. */
export function Reveal({ order = 0, motion, whenInView = false, className, style, children }: Readonly<RevealProps>) {
  const entrance = whenInView ? { whileInView: HOME_SHOWN, viewport: homeSectionViewport(motion) } : { animate: HOME_SHOWN };
  return (
    <m.div
      className={className}
      style={style}
      initial={motion.enabled ? homeHiddenState(motion) : false}
      {...entrance}
      transition={homeEntranceTransition(motion, order)}
      data-motion-effect={motion.enabled ? motion.effect : undefined}
    >
      {children}
    </m.div>
  );
}
