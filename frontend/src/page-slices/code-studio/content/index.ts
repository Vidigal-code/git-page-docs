import type { LanguageCode } from "@/entities/docs";
import studioContent from "./studio.content.json";

/** Every text of the page; the texts of the container itself come from the language menu of the site. */
export interface StudioTexts {
  title: string;
  lead: string;
  backToSearch: string;
  language: string;
  programTitle: string;
  programTitlePlaceholder: string;
  program: string;
  input: string;
  expectedOutput: string;
  steps: string;
  stepsHint: string;
  step: string;
  line: string;
  variables: string;
  variablesPlaceholder: string;
  stack: string;
  stackPlaceholder: string;
  output: string;
  note: string;
  addStep: string;
  removeStep: string;
  noSteps: string;
  startOver: string;
  startEmpty: string;
  preview: string;
  previewHint: string;
  files: string;
  downloadConfig: string;
  downloadSource: string;
  useInSite: string;
  useInSiteHint: string;
  copy: string;
  copied: string;
  close: string;
  fullscreen: string;
}

const TEXTS: Readonly<Record<string, StudioTexts>> = studioContent;

/** The texts of the page in the language of the reader; English when the language has none. */
export function getStudioTexts(language: LanguageCode): StudioTexts {
  return TEXTS[language] ?? TEXTS.en;
}
