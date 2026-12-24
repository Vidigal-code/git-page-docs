"use client";

import { useState } from "react";

/** The least time between two drawings of the page while something of it is being changed: a color that is dragged is seen on its way, and the page is not drawn for each step of it. */
const DRAFT_INTERVAL_MS = 120;

/** Draws the page once enough time went by since it was last drawn. What it answers with calls the drawing off, for a later one to take its place. */
export type SpacedDraft = (draw: () => void) => () => void;

/** Keeps the drawings of a page that is being changed apart from one another. */
export function useSpacedDraft(): SpacedDraft {
  const [ask] = useState((): SpacedDraft => {
    let last = -DRAFT_INTERVAL_MS;
    return (draw) => {
      const timer = window.setTimeout(() => {
        last = performance.now();
        draw();
      }, Math.max(0, last + DRAFT_INTERVAL_MS - performance.now()));
      return () => window.clearTimeout(timer);
    };
  });
  return ask;
}
