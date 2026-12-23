import { getLangMenuLabelFromMenu, type LanguageCode } from "@/entities/docs";

/** The words the JSON context is shown with, in a page of its own and in the dialog of the header. */
export interface JsonContextLabels {
  title: string;
  description: string;
  /** What the dialog chooses between: the languages the file is written in. */
  languages: string;
  loading: string;
  missing: string;
  /** How the file is written, said after `missing`. */
  missingHint: string;
  failed: string;
  copy: string;
  copied: string;
  copyError: string;
  download: string;
  openFile: string;
  back: string;
  versionLabel: string;
  pagesLabel: string;
}

type LabelKey = keyof JsonContextLabels;

/** Language-menu key and English fallback of each label. */
const LABEL_SOURCES: Record<LabelKey, readonly [key: string, fallback: string]> = {
  title: ["jsonContextTitle", "JSON context"],
  description: ["jsonContextDescription", "The whole documentation of this language in one file, to hand to an AI model."],
  languages: ["jsonContextLanguages", "Language of the file"],
  loading: ["jsonContextLoading", "Loading the JSON context..."],
  missing: ["jsonContextMissing", "This documentation has no JSON context with this name in this language."],
  missingHint: ["jsonContextMissingHint", "Whoever keeps the documentation writes it with the command line:"],
  failed: ["jsonContextFailed", "The JSON context could not be loaded. Check the connection and reload the page."],
  copy: ["jsonContextCopy", "Copy JSON"],
  copied: ["jsonContextCopied", "Copied"],
  copyError: ["jsonContextCopyError", "Could not copy"],
  download: ["jsonContextDownload", "Download JSON"],
  openFile: ["jsonContextOpenFile", "Open the file in a new tab"],
  back: ["jsonContextBack", "Back to the documentation"],
  versionLabel: ["jsonContextVersion", "version"],
  pagesLabel: ["jsonContextPages", "pages"],
};

/** The words in the language being read, each falling back to English and then to the one it ships with. */
export function resolveJsonContextLabels(langMenu: Record<LanguageCode, Record<string, string>>, language: LanguageCode): JsonContextLabels {
  const entries = Object.entries(LABEL_SOURCES).map(([label, [key, fallback]]) => [label, getLangMenuLabelFromMenu(langMenu, language, key, fallback)]);
  return Object.fromEntries(entries) as unknown as JsonContextLabels;
}
