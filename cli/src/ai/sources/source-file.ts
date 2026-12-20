import { isProtectedPath } from "@gitpagedocs/tools";
import { STANDARD_DOCS_DIR, STANDARD_LAYOUTS_DIR } from "@gitpagedocs/tools/config-format";

/** A file the documentation can be written from. Its content is read only when a page needs it. */
export interface SourceFile {
  /** How the file is named to the model: its path in the project, or `owner/repo/path` for one read from GitHub. */
  name: string;
  /** Bytes, when the place it comes from tells. */
  size?: number;
  read(): Promise<string>;
}

/** Larger files are data or generated code: they are left out. */
export const MAX_SOURCE_FILE_BYTES = 200_000;

/** Folders that hold what was installed, built or generated, never what was written. */
const SKIPPED_FOLDERS: ReadonlySet<string> = new Set([
  "node_modules",
  ".git",
  ".next",
  ".turbo",
  ".cache",
  ".venv",
  "__pycache__",
  "out",
  "dist",
  "build",
  "coverage",
  "prebuilt",
  "vendor",
  "test-results",
  "playwright-report",
  STANDARD_DOCS_DIR,
  STANDARD_LAYOUTS_DIR,
]);

/** Files that pin dependency versions: long and of no use to a reader. */
const LOCK_FILES: ReadonlySet<string> = new Set([
  "pnpm-lock.yaml",
  "package-lock.json",
  "yarn.lock",
  "bun.lock",
  "cargo.lock",
  "poetry.lock",
  "composer.lock",
  "gemfile.lock",
  "go.sum",
]);

const GENERATED_SUFFIXES: readonly string[] = [".min.js", ".min.css", ".map", ".snap"];

/** Files without an extension that are text all the same. */
const TEXT_FILE_NAMES: ReadonlySet<string> = new Set(["dockerfile", "makefile", "license", "readme", "procfile", "justfile"]);

const TEXT_EXTENSIONS: ReadonlySet<string> = new Set([
  ".md", ".mdx", ".markdown", ".txt", ".rst", ".adoc",
  ".json", ".jsonc", ".yml", ".yaml", ".toml", ".ini", ".xml", ".html", ".htm",
  ".css", ".scss", ".sass", ".less",
  ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".mts", ".cts", ".vue", ".svelte", ".astro",
  ".py", ".rb", ".go", ".rs", ".java", ".kt", ".kts", ".swift", ".dart", ".scala",
  ".c", ".h", ".cc", ".cpp", ".hpp", ".cs", ".php", ".lua", ".r", ".ex", ".exs", ".erl", ".hs",
  ".sh", ".bash", ".ps1", ".bat", ".sql", ".graphql", ".gql", ".proto", ".tf", ".gradle", ".cmake",
]);

/** Whether a file, by its path from the folder it belongs to, holds credentials: it is never sent to a model, wherever it comes from. */
export function isSecretFile(filePath: string): boolean {
  return isProtectedPath(filePath, "read");
}

function isText(fileName: string): boolean {
  const dot = fileName.lastIndexOf(".");
  return dot > 0 ? TEXT_EXTENSIONS.has(fileName.slice(dot)) : TEXT_FILE_NAMES.has(fileName);
}

/** Whether a folder, by its name, holds files worth reading. */
export function isSourceFolder(name: string): boolean {
  return !SKIPPED_FOLDERS.has(name);
}

/**
 * Whether a file, by its path and size, is something a documentation is
 * written from: text someone wrote, outside the folders of installed, built
 * and generated files, holding no credentials.
 */
export function isSourceFile(filePath: string, size?: number): boolean {
  const segments = filePath.replaceAll("\\", "/").split("/");
  const fileName = (segments.pop() ?? "").toLowerCase();
  if (segments.some((folder) => !isSourceFolder(folder))) return false;
  if (LOCK_FILES.has(fileName) || isSecretFile(filePath)) return false;
  if (GENERATED_SUFFIXES.some((suffix) => fileName.endsWith(suffix))) return false;
  if (size !== undefined && size > MAX_SOURCE_FILE_BYTES) return false;
  return isText(fileName);
}
