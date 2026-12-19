import { getLangMenuLabelFromMenu, type SiteConfig } from "@/entities/docs";

/** What a way back to the top of the page is called, in the language of the reader. */
export function backToTopLabel(langmenu: SiteConfig["langmenu"], language: string): string {
  return getLangMenuLabelFromMenu(langmenu, language, "backToTop", "Back to top");
}
