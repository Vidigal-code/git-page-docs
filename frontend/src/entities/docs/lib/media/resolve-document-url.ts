import { STANDARD_PROJECT_FOLDERS, resolveProjectPath, type ProjectFolders } from "@gitpagedocs/tools/config-format";
import { toFullPath } from "@/shared/lib/base-path";
import { resolveRepositoryRef } from "@/shared/lib/remote/github-url";

export interface DocumentUrlContext {
  source: "local" | "remote";
  owner?: string;
  repo?: string;
  /** Folders of a remote repository; the standard ones when omitted. */
  folders?: ProjectFolders;
  /** The address the page has for a file it keeps itself, by the path of the file; a file it does not keep is fetched from the source. */
  fileAddress?: (path: string) => string | undefined;
}

const LOCAL_URL_BASE = "https://gitpagedocs.local/";
const FIRST_PRINTABLE_CHARACTER = 32;
const DELETE_CHARACTER = 127;

function resolveSafePath(path: string, context: DocumentUrlContext): string {
  const url = new URL(path, LOCAL_URL_BASE);
  if (url.protocol !== "http:" && url.protocol !== "https:") return "";
  if (/^https?:\/\//i.test(path)) return url.href;
  const repositoryPath = resolveProjectPath(path, context.folders ?? STANDARD_PROJECT_FOLDERS);
  const keptAddress = context.fileAddress?.(repositoryPath.replace(/^\//, ""));
  if (keptAddress) return keptAddress;
  if (context.source === "remote") {
    if (!context.owner || !context.repo) return "";
    return new URL(repositoryPath.replace(/^\//, ""), `https://raw.githubusercontent.com/${encodeURIComponent(context.owner)}/${encodeURIComponent(context.repo)}/${resolveRepositoryRef(context.owner, context.repo)}/`).href;
  }
  return toFullPath(`${url.pathname}${url.search}${url.hash}`);
}

export function resolveDocumentUrl(value: string | undefined, context: DocumentUrlContext): string {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const decoded = decodeURIComponent(value);
    const hasControlCharacter = [...decoded].some((character) => {
      const codePoint = character.codePointAt(0) ?? FIRST_PRINTABLE_CHARACTER;
      return codePoint < FIRST_PRINTABLE_CHARACTER || codePoint === DELETE_CHARACTER;
    });
    if (hasControlCharacter || decoded.includes("\\") || decoded.trim().startsWith("//")) return "";
    if (decoded.split(/[/?#]/).includes("..")) return "";
    return resolveSafePath(value.trim(), context);
  } catch {
    return "";
  }
}
