import { isJsonContextFileName, jsonContextPath } from "@gitpagedocs/tools/json-context/viewer";
import { resolveDocumentUrl, type DocumentUrlContext } from "../media/resolve-document-url";

/** A file name that stands for any JSON context while the address of its folder is worked out. */
const ANY_FILE = "context.json";

/**
 * The address of the folder that holds the JSON contexts of each language of
 * a version, wherever its documentation is fetched from. The name of a file
 * is joined to it by `jsonContextAddress`. A language that can be no folder
 * name has none, and neither has a documentation without a version.
 */
export function jsonContextFolderAddresses(versionConfigPath: string | undefined, languages: readonly string[], context: DocumentUrlContext): Record<string, string> {
  if (!versionConfigPath) return {};
  const folders = languages.flatMap((language) => {
    const path = jsonContextPath(versionConfigPath, language, ANY_FILE);
    const address = path ? resolveDocumentUrl(path, context) : "";
    return address.endsWith(ANY_FILE) ? [[language, address.slice(0, -ANY_FILE.length)] as const] : [];
  });
  return Object.fromEntries(folders);
}

/** The address of one JSON context of a language, by the name of its file; nothing for a language with no folder or a name that is no safe file name. */
export function jsonContextAddress(folders: Readonly<Record<string, string>> | undefined, language: string, fileName: string): string | undefined {
  const folder = folders?.[language];
  return folder && isJsonContextFileName(fileName) ? `${folder}${fileName}` : undefined;
}
