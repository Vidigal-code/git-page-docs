"use client";

import { getLangMenuLabelFromMenu, type LoadedDocsData } from "@/entities/docs";
import { BackgroundAnimationControl, type ThemeBackgroundPlayback } from "@/features/theme-background";
import { resolveControlIcon } from "@/shared/lib/icons/resolve-control-icon";
import styles from "../docs-shell.module.css";

interface DocsShellBackgroundControlProps {
  playback: ThemeBackgroundPlayback;
  site: LoadedDocsData["config"]["site"];
  language: string;
  isLight: boolean;
}

/** The button that stops what moves in the background of a theme and sets it going again. A theme with nothing that moves has none. */
export function DocsShellBackgroundControl({ playback, site, language, isLight }: Readonly<DocsShellBackgroundControlProps>) {
  if (!playback.showControl) return null;
  const action = playback.paused ? "Resume" : "Pause";
  return (
    <BackgroundAnimationControl
      paused={playback.paused}
      onToggle={playback.toggle}
      label={getLangMenuLabelFromMenu(site.langmenu, language, `backgroundAnimation${action}`, `${action} background animation`)}
      icon={resolveControlIcon(site, { name: `BackgroundAnimation${action}`, mode: isLight ? "light" : "dark" })}
      className={`${styles.button} ${styles.backgroundAnimationButton}`}
    />
  );
}
