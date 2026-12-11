import { getLangMenuLabelFromMenu, type LanguageCode, type SiteConfig } from "@/entities/docs";

/** Language-menu key and English fallback of every text the downloads container shows. */
const DOWNLOADS_LABEL_SOURCES = {
  title: ["titleHeaderMenuDownloads", "Downloads"],
  download: ["downloadsDownload", "Download"],
  downloading: ["downloadsDownloading", "Downloading..."],
  failed: ["downloadsFailed", "The file could not be downloaded here. It was opened in a new tab instead."],
  empty: ["downloadsEmpty", "There are no files to download."],
  issues: ["downloadsIssues", "Problems found in the downloads configuration"],
  pages: ["downloadsPages", "Pages of files"],
  page: ["downloadsPage", "Page"],
  previousPage: ["downloadsPreviousPage", "Previous files"],
  nextPage: ["downloadsNextPage", "Next files"],
} as const satisfies Record<string, readonly [key: string, fallback: string]>;

export type DownloadsLabels = Record<keyof typeof DOWNLOADS_LABEL_SOURCES, string>;

export function resolveDownloadsLabels(langmenu: SiteConfig["langmenu"] | undefined, language: LanguageCode): DownloadsLabels {
  const menu = langmenu ?? {};
  return Object.fromEntries(
    Object.entries(DOWNLOADS_LABEL_SOURCES).map(([name, [key, fallback]]) => [name, getLangMenuLabelFromMenu(menu, language, key, fallback)]),
  ) as DownloadsLabels;
}

/** Keys the language bundles must provide for the downloads container. */
export const DOWNLOADS_LABEL_KEYS: readonly string[] = Object.values(DOWNLOADS_LABEL_SOURCES).map(([key]) => key);
