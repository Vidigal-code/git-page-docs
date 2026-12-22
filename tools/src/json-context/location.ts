/** Folder of the JSON contexts, inside the folder of each language of a version. */
export const JSON_CONTEXT_DIRECTORY = "jsoncontext";

const FILE_NAME = /^[A-Za-z0-9][\w.-]*\.json$/;
const MAX_FILE_NAME_LENGTH = 100;
const LANGUAGE = /^[A-Za-z0-9][\w-]*$/;
const PARENT_FOLDER = "..";

/** Whether a value names a JSON context: one file name, with no folder, that ends in `.json`. */
export function isJsonContextFileName(value: unknown): value is string {
  return typeof value === "string" && value.length <= MAX_FILE_NAME_LENGTH && FILE_NAME.test(value) && !value.includes(PARENT_FOLDER);
}

/** Whether a path is the one of a JSON context: a file with such a name, right inside the folder of the JSON contexts. */
export function isJsonContextPath(path: string): boolean {
  const parts = path.split("/");
  return parts.at(-2) === JSON_CONTEXT_DIRECTORY && isJsonContextFileName(parts.at(-1));
}

/**
 * Where the JSON context of one language of a version is, as a configuration
 * writes paths: in the folder of the language, beside the configuration of the
 * version. Nothing for a language or a name that is no single safe segment.
 */
export function jsonContextPath(versionConfigPath: string, language: string, fileName: string): string | undefined {
  if (!LANGUAGE.test(language) || !isJsonContextFileName(fileName)) return undefined;
  const folder = versionConfigPath.includes("/") ? versionConfigPath.slice(0, versionConfigPath.lastIndexOf("/") + 1) : "";
  return `${folder}${language}/${JSON_CONTEXT_DIRECTORY}/${fileName}`;
}
