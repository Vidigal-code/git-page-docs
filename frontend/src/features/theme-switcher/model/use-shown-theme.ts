"use client";

import { useState } from "react";
import type { LayoutItem } from "@/entities/docs";

interface ShownTheme {
  /** The theme to draw in place of the one the reader chose; undefined while none is asked for, or while it is not among the themes yet. */
  shownLayout: LayoutItem | undefined;
  /** Gives the page back to the reader, who chose another theme meanwhile. */
  leaveShown: () => void;
}

/**
 * A theme the page draws because whoever hosts it asks for it, as a studio
 * does with the one being edited. Nothing of it is kept: once it is not asked
 * for, the theme of the reader is drawn again. A choice the reader makes in
 * the meantime wins, until another theme is asked for or the themes are
 * written again: what is being written is what the page draws.
 */
export function useShownTheme(layouts: readonly LayoutItem[], askedId: string | undefined): ShownTheme {
  const [left, setLeft] = useState<{ id: string | undefined; layouts: readonly LayoutItem[] }>();
  if (left && (left.id !== askedId || left.layouts !== layouts)) setLeft(undefined);
  return {
    shownLayout: left ? undefined : layouts.find((layout) => layout.id === askedId),
    leaveShown: () => setLeft({ id: askedId, layouts }),
  };
}
