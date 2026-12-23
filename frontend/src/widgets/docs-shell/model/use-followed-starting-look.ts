"use client";

import { useEffect, useRef } from "react";
import type { ContainerMode } from "@/entities/docs";
import { selectContainerMode } from "./container-mode";

/** The look a visit of a site starts with, as its settings say it. */
export interface StartingLook {
  /** The theme, in the mode the site starts with; undefined for a site with no theme. */
  themeId: string | undefined;
  containerMode: ContainerMode;
  /** Whether the reader may choose another container style. */
  isContainerModeChosen: boolean;
}

/**
 * Shows the look a site starts with whenever its settings name another one, as
 * if the reader had chosen it. What a reader chose wins over the site, so a
 * page that edits the site would go on showing the look it had when the
 * editing began. A documentation that is read follows nothing.
 */
export function useFollowedStartingLook(
  isFollowed: boolean,
  { themeId, containerMode, isContainerModeChosen }: StartingLook,
  onThemeChange: (themeId: string) => void,
): void {
  const shown = useRef({ themeId, containerMode, isContainerModeChosen });

  useEffect(() => {
    const before = shown.current;
    shown.current = { themeId, containerMode, isContainerModeChosen };
    if (!isFollowed) return;
    if (themeId !== undefined && themeId !== before.themeId) onThemeChange(themeId);
    // A style the reader may no longer choose, or may choose again, is the one the site starts with as well.
    if (containerMode !== before.containerMode || isContainerModeChosen !== before.isContainerModeChosen) selectContainerMode(containerMode);
  }, [isFollowed, themeId, containerMode, isContainerModeChosen, onThemeChange]);
}
