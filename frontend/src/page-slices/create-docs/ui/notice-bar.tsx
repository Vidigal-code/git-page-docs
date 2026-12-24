"use client";

import { problemText, type StudioTexts } from "../content";
import styles from "./studio.module.css";

/** The texts that say something was done. */
export type DoneText = "saved" | "added" | "removed" | "renamed" | "imported" | "exported" | "wasReset" | "cleared" | "undone" | "redone" | "duplicated" | "moved" | "wasHidden";

export type Notice = { kind: "done"; text: DoneText } | { kind: "problem"; reason: unknown };

interface NoticeBarProps {
  texts: StudioTexts;
  /** What is said; nothing while the studio is at work. */
  notice: Notice | null;
  onClose: () => void;
}

/** What the studio says above its bar: that something was done, that it is at work, or what went wrong, which stays until it is closed. */
export function NoticeBar({ texts, notice, onClose }: Readonly<NoticeBarProps>) {
  if (notice?.kind === "problem") {
    return (
      <div className={styles.notice} data-kind="problem" role="alert">
        <span>{problemText(texts, notice.reason)}</span>
        <button type="button" className={styles.controlButton} onClick={onClose}>{texts.close}</button>
      </div>
    );
  }
  return <output className={styles.notice} data-kind="done"><span>{notice ? texts[notice.text] : texts.working}</span></output>;
}
