import type { LanguageCode } from "@/entities/docs";
import type { AddableType } from "../model/containers";
import type { PartRef } from "../model/parts";
import { StudioError, type Problem } from "../model/project";
import type { SearchGroup } from "../model/search";
import type { SiteControlId } from "../model/site-controls";
import type { SiteSection } from "../model/site-sections";
import type { NewThemeMode } from "../model/themes";
import studioContent from "./studio.content.json";

/** The formats a documentation is exported in. */
export type ExportFormat = "zip" | "rar" | "7z" | "folder";

type EnglishTexts = (typeof studioContent)["en"];

/** Every text of the studio. A text with a name in braces takes what it names in its place. */
export interface StudioTexts extends Omit<EnglishTexts, "groups" | "parts" | "types" | "formats" | "problems" | "sections" | "themeModes" | "controls"> {
  groups: Record<SearchGroup, string>;
  parts: Record<PartRef["kind"], string>;
  types: Record<AddableType, string>;
  formats: Record<ExportFormat, string>;
  problems: Record<Problem, string>;
  /** The parts of the settings of a site that are edited alone. */
  sections: Record<SiteSection, string>;
  /** What a new theme is made for: one mode, or a theme for each. */
  themeModes: Record<NewThemeMode, string>;
  /** What a part of the site draws that is turned on or off, or given another icon. */
  controls: Record<SiteControlId, string>;
}

const TEXTS: Readonly<Record<string, StudioTexts>> = studioContent;

/** The texts of the studio in the language of its user; English when the language has none. */
export function getStudioTexts(language: LanguageCode): StudioTexts {
  return TEXTS[language] ?? TEXTS.en;
}

/** What went wrong, said to the user: a problem of the studio in its own words, anything else as it describes itself. */
export function problemText(texts: StudioTexts, reason: unknown): string {
  if (reason instanceof StudioError) return fill(texts.problems[reason.problem], { detail: reason.detail, ...reason.values }).trim();
  return fill(texts.problem, { detail: reason instanceof Error ? reason.message : String(reason) });
}

/** A text with what its names in braces stand for. */
export function fill(text: string, values: Readonly<Record<string, string | number>>): string {
  return text.replaceAll(/\{(\w+)\}/g, (placeholder, name: string) => (name in values ? String(values[name]) : placeholder));
}
