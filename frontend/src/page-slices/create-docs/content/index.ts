import type { ContainerAction, ContainerButtonOpen, LanguageCode } from "@/entities/docs";
import { fill } from "@/shared/lib/fill-text";
import type { AddableType } from "../model/containers";
import type { AddedKind } from "../model/in-place/added-blocks";
import type { PagePart, SettingId } from "../model/in-place/page-settings";
import type { PartRef } from "../model/parts";
import { StudioError, type Problem } from "../model/project";
import type { SearchGroup } from "../model/search";
import type { SiteControlId } from "../model/site-controls";
import type { SiteSection } from "../model/site-sections";
import type { ThemeSectionId } from "../model/theme-hints";
import type { Entrance, MotionKind } from "../model/theme-motion";
import type { NewThemeMode } from "../model/themes";
import inPlaceContent from "./in-place.content.json";
import studioContent from "./studio.content.json";

export { fill };

/** The formats a documentation is exported in. */
export type ExportFormat = "zip" | "rar" | "7z" | "folder";

type EnglishTexts = (typeof studioContent)["en"];
type EnglishInPlaceTexts = (typeof inPlaceContent)["en"];

/** The texts of the mode in which everything is changed where the page draws it. */
export interface InPlaceTexts extends Omit<EnglishInPlaceTexts, "parts" | "actions" | "settings" | "choices" | "opensAs" | "added"> {
  /** What is changed on a page, by what the page calls it. */
  parts: Record<PagePart, string>;
  actions: Record<ContainerAction, string>;
  settings: Record<SettingId, string>;
  /** What a setting is chosen from. */
  choices: Readonly<Record<string, string>>;
  opensAs: Record<ContainerButtonOpen, string>;
  /** What is put after a text: another text, a picture or a button. */
  added: Record<AddedKind | "picture" | "button", string>;
}

/** Every text of the studio. A text with a name in braces takes what it names in its place. */
export interface StudioTexts extends Omit<EnglishTexts, "groups" | "parts" | "types" | "formats" | "problems" | "sections" | "themeModes" | "controls" | "themeSectionNames" | "motions" | "entrances"> {
  groups: Record<SearchGroup, string>;
  parts: Record<PartRef["kind"], string>;
  types: Record<AddableType, string>;
  formats: Record<ExportFormat, string>;
  problems: Record<Problem, string>;
  /** The parts of the settings of a site that are edited alone. */
  sections: Record<SiteSection, string>;
  /** What a new theme is made for: one mode, or a theme for each. */
  themeModes: Record<NewThemeMode, string>;
  /** The parts a theme is edited in. */
  themeSectionNames: Record<ThemeSectionId, string>;
  /** What is added to the background of a theme in one press. */
  motions: Record<MotionKind, string>;
  /** How the containers of a page enter. */
  entrances: Record<Entrance, string>;
  /** What a part of the site draws that is turned on or off, or given another icon. */
  controls: Record<SiteControlId, string>;
  inPlace: InPlaceTexts;
}

/** The language of the studio for who reads in one it has no texts in. */
export const DEFAULT_STUDIO_LANGUAGE = "en";

const TEXTS: Readonly<Record<string, StudioTexts>> = {
  en: { ...studioContent.en, inPlace: inPlaceContent.en },
  pt: { ...studioContent.pt, inPlace: inPlaceContent.pt },
  es: { ...studioContent.es, inPlace: inPlaceContent.es },
};

/** The language the studio has texts in for a language, whatever its country; null when it has none. */
export function studioLanguage(language: LanguageCode): string | null {
  return [language, language.split("-", 1)[0]].find(code => Object.hasOwn(TEXTS, code)) ?? null;
}

/** The texts of the studio in the language of its user; English when the language has none. */
export function getStudioTexts(language: LanguageCode): StudioTexts {
  return TEXTS[studioLanguage(language) ?? DEFAULT_STUDIO_LANGUAGE];
}

/** What went wrong, said to the user: a problem of the studio in its own words, anything else as it describes itself. */
export function problemText(texts: StudioTexts, reason: unknown): string {
  if (reason instanceof StudioError) return fill(texts.problems[reason.problem], { detail: reason.detail, ...reason.values }).trim();
  return fill(texts.problem, { detail: reason instanceof Error ? reason.message : String(reason) });
}
