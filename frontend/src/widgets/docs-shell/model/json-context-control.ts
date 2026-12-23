import { jsonContextAbsence, readJsonContextSettings } from "@gitpagedocs/tools/json-context/viewer";
import { getLanguageLabelFromMenu, jsonContextAddress, type LoadedDocsData } from "@/entities/docs";
import { resolveJsonContextLabels, type JsonContextLabels, type JsonContextLanguageFile, type JsonContextLanguageFiles } from "@/features/json-context";

/** What the button of the JSON context opens: the file of each language, and the words it is shown with. */
export interface OfferedJsonContext {
  files: JsonContextLanguageFiles;
  fileName: string;
  labels: JsonContextLabels;
}

/**
 * The JSON context the header of a documentation offers: the file of each
 * language it is written in, named as the reader reads the language. Nothing
 * for a site that is written no file, as one that turned the JSON context off
 * or asks for a password, or when the documentation has no place for the file
 * in any language.
 */
export function offeredJsonContext(data: LoadedDocsData, language: string): OfferedJsonContext | undefined {
  const { site } = data.config;
  if (jsonContextAbsence(site)) return undefined;
  const { fileName } = readJsonContextSettings(site.jsonContext);
  const files = data.availableLanguages.flatMap((written): JsonContextLanguageFile[] => {
    const address = jsonContextAddress(data.jsonContextFolders, written, fileName);
    return address ? [{ language: written, label: getLanguageLabelFromMenu(site.langmenu, language, written), address }] : [];
  });
  const first = files.at(0);
  return first ? { files: [first, ...files.slice(1)], fileName, labels: resolveJsonContextLabels(site.langmenu, language) } : undefined;
}
