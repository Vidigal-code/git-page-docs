"use client";

import { useState } from "react";
import { getLangMenuLabelFromMenu, type LanguageCode, type LayoutsIssue } from "@/entities/docs";
import { OFFICIAL_LAYOUTS_PAGE_URL } from "@/shared/config/remote-urls";
import styles from "./layouts-fallback-notice.module.css";

/** A catalog can have hundreds of layouts: the first files are enough to find the cause. */
const MAX_LISTED_FILES = 5;

interface LayoutsFallbackNoticeProps {
  issues: readonly LayoutsIssue[] | undefined;
  langmenu: Record<LanguageCode, Record<string, string>>;
  language: LanguageCode;
}

/** Alerts that the official layouts are shown because the ones of the project cannot be used, and which files caused it. */
export function LayoutsFallbackNotice({ issues, langmenu, language }: Readonly<LayoutsFallbackNoticeProps>) {
  const [closed, setClosed] = useState(false);
  if (closed || !issues?.length) return null;

  const label = (key: string, fallback: string) => getLangMenuLabelFromMenu(langmenu, language, key, fallback);
  const reasons: Record<LayoutsIssue["kind"], string> = {
    missing: label("layoutsFallbackMissing", "not found or could not be read"),
    invalid: label("layoutsFallbackInvalid", "invalid content"),
  };
  const unlisted = issues.length - MAX_LISTED_FILES;

  return (
    <section className={styles.notice} role="alert">
      <p className={styles.title}>{label("layoutsFallbackTitle", "The layouts of this project were not rendered")}</p>
      <p>{label("layoutsFallbackSummary", "Something in them is missing or broken, so the official layouts are shown instead.")}</p>
      <ul className={styles.files}>
        {issues.slice(0, MAX_LISTED_FILES).map(({ kind, file }, position) => (
          <li key={`${position}:${file}`}><code>{file}</code>: {reasons[kind]}</li>
        ))}
        {unlisted > 0 && <li>+{unlisted}</li>}
      </ul>
      <div className={styles.actions}>
        <a href={OFFICIAL_LAYOUTS_PAGE_URL} target="_blank" rel="noreferrer">{label("layoutsFallbackLink", "See the official layouts")}</a>
        <button type="button" onClick={() => setClosed(true)}>{label("menuClose", "Close")}</button>
      </div>
    </section>
  );
}
