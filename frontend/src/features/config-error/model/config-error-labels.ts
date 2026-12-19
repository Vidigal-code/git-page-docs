import { getLangMenuLabelFromMenu, type LanguageCode } from "@/entities/docs";

export interface ConfigErrorLabels {
  title: string;
  summary: string;
  detailsTitle: string;
  reason: string;
  fileLabel: string;
  outdatedKeyLabel: string;
  currentKeyLabel: string;
  suggestionTitle: string;
  suggestion: string;
  /** For a file named in `extends` that could not be used. */
  partSummary: string;
  partReason: string;
  partProblemLabel: string;
  partSuggestion: string;
}

type LabelKey = keyof ConfigErrorLabels;

/** Language-menu key and English fallback of each label. */
const LABEL_SOURCES: Record<LabelKey, readonly [key: string, fallback: string]> = {
  title: ["configErrorTitle", "The documentation could not be rendered"],
  summary: [
    "configErrorOutdatedSummary",
    "An error occurred while reading the configuration: it uses a format from an earlier version of GitPageDocs that is no longer supported.",
  ],
  detailsTitle: ["configErrorDetailsTitle", "Error found"],
  reason: ["configErrorOutdatedReason", "Outdated configuration format"],
  fileLabel: ["configErrorFileLabel", "File"],
  outdatedKeyLabel: ["configErrorOutdatedKeyLabel", "Outdated key"],
  currentKeyLabel: ["configErrorCurrentKeyLabel", "Current key"],
  suggestionTitle: ["configErrorSuggestionTitle", "How to resolve it"],
  suggestion: [
    "configErrorOutdatedSuggestion",
    "Please update the documentation: generate it again with the latest version of the GitPageDocs CLI, or rename the keys listed above, and then publish it.",
  ],
  partSummary: ["configErrorPartSummary", "An error occurred while reading the configuration: one of the files it names in \"extends\" could not be used."],
  partReason: ["configErrorPartReason", "Unusable configuration file"],
  partProblemLabel: ["configErrorPartProblemLabel", "Problem"],
  partSuggestion: ["configErrorPartSuggestion", "Please fix the file named above, or remove it from \"extends\", and then publish the documentation. Each file must be inside the folder of the configuration and be .json, .xml, .js, .mjs, .ts, .txt or .ini."],
};

export function resolveConfigErrorLabels(
  langmenu: Record<LanguageCode, Record<string, string>>,
  language: LanguageCode,
): ConfigErrorLabels {
  const entries = (Object.keys(LABEL_SOURCES) as LabelKey[]).map((label) => {
    const [key, fallback] = LABEL_SOURCES[label];
    return [label, getLangMenuLabelFromMenu(langmenu, language, key, fallback)] as const;
  });
  return Object.fromEntries(entries) as unknown as ConfigErrorLabels;
}
