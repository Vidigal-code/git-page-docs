import { getLangMenuLabelFromMenu, type LanguageCode, type SiteConfig } from "@/entities/docs";

/** Language-menu key and English fallback of every text the links container shows. */
const LINKS_LABEL_SOURCES = {
  title: ["titleHeaderMenuLinks", "Links"],
  open: ["linksOpen", "Open"],
  openNewTab: ["linksOpenNewTab", "Open in a new tab"],
  empty: ["linksEmpty", "There are no links."],
  issues: ["linksIssues", "Problems found in the links configuration"],
  pages: ["linksPages", "Pages of links"],
  page: ["linksPage", "Page"],
  previousPage: ["linksPreviousPage", "Previous links"],
  nextPage: ["linksNextPage", "Next links"],
} as const satisfies Record<string, readonly [key: string, fallback: string]>;

export type LinksLabels = Record<keyof typeof LINKS_LABEL_SOURCES, string>;

export function resolveLinksLabels(langmenu: SiteConfig["langmenu"] | undefined, language: LanguageCode): LinksLabels {
  const menu = langmenu ?? {};
  return Object.fromEntries(
    Object.entries(LINKS_LABEL_SOURCES).map(([name, [key, fallback]]) => [name, getLangMenuLabelFromMenu(menu, language, key, fallback)]),
  ) as LinksLabels;
}

/** Keys the language bundles must provide for the links container. */
export const LINKS_LABEL_KEYS: readonly string[] = Object.values(LINKS_LABEL_SOURCES).map(([key]) => key);
