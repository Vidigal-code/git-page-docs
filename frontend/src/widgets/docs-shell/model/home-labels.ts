import { getLangMenuLabelFromMenu, type LanguageCode, type SiteConfig } from "@/entities/docs";

/** Language-menu key and English fallback of every text the cover container shows. */
const HOME_LABEL_SOURCES = {
  title: ["titleHeaderMenuHome", "Home"],
  issues: ["homeIssues", "Problems found in the cover configuration"],
  copyCommand: ["homeCopyCommand", "Copy the command"],
  commandCopied: ["homeCommandCopied", "Copied"],
  video: ["homeVideo", "Introduction video"],
  audio: ["homeAudio", "Audio"],
  features: ["homeFeatures", "Highlights"],
  navigation: ["homeNavigation", "Cover navigation"],
} as const satisfies Record<string, readonly [key: string, fallback: string]>;

export type HomeLabels = Record<keyof typeof HOME_LABEL_SOURCES, string>;

export function resolveHomeLabels(langmenu: SiteConfig["langmenu"] | undefined, language: LanguageCode): HomeLabels {
  const menu = langmenu ?? {};
  return Object.fromEntries(
    Object.entries(HOME_LABEL_SOURCES).map(([name, [key, fallback]]) => [name, getLangMenuLabelFromMenu(menu, language, key, fallback)]),
  ) as HomeLabels;
}

/** Keys the language bundles must provide for the cover container. */
export const HOME_LABEL_KEYS: readonly string[] = Object.values(HOME_LABEL_SOURCES).map(([key]) => key);
