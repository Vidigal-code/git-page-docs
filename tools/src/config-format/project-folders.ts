/**
 * Where the documentation of a repository is. The standard folders need no
 * declaration; a repository with other names says so in one file at its root,
 * `gitpagedocsconfig` in JSON, XML, JavaScript or TypeScript:
 *
 *   { "gitpagedocs": "docs", "gitpagelayouts": "layouts" }
 *
 * The paths written inside the documentation keep starting with `gitpagedocs/`,
 * whatever the folder is called: that name stands for the docs folder.
 */
import { ConfigModuleError, parseConfigModule } from "./parse-config-module";
import { parseConfigXml } from "./parse-config-xml";

export const STANDARD_DOCS_DIR = "gitpagedocs";
export const STANDARD_LAYOUTS_DIR = "gitpagelayouts";

/** Names the project file can have, in the order they are looked for. */
export const PROJECT_FILE_NAMES = [
  "gitpagedocsconfig.json",
  "gitpagedocsconfig.xml",
  "gitpagedocsconfig.js",
  "gitpagedocsconfig.ts",
] as const;
export type ProjectFileName = (typeof PROJECT_FILE_NAMES)[number];

/** Keys of the project file: each one is named after the standard folder it replaces. */
const DOCS_KEY = STANDARD_DOCS_DIR;
const LAYOUTS_KEY = STANDARD_LAYOUTS_DIR;

const XML_FILE = /\.xml$/i;
const FOLDER_SEGMENT = /^[A-Za-z0-9._-]+$/;
const RELATIVE_SEGMENTS: ReadonlySet<string> = new Set([".", ".."]);
const STANDARD_DOCS_PREFIX = new RegExp(String.raw`^(?:\.?/)?${STANDARD_DOCS_DIR}/`);

export interface ProjectFolders {
  /** Holds `config.json`, `langs/` and the pages. */
  docsDir: string;
  /** Holds the layouts index and its templates. Set only when the project file names it. */
  layoutsDir?: string;
  /** Why the layouts folder the project file names cannot be used; the documentation does not depend on it. */
  layoutsIssue?: { file: string; message: string };
  /** The paths under `docsDir` say where the files really are: see `settlePathStyle`. */
  realPaths?: boolean;
}

export const STANDARD_PROJECT_FOLDERS: Readonly<ProjectFolders> = Object.freeze({ docsDir: STANDARD_DOCS_DIR });

/** The folders of a repository, or why the project file that names them (said first) cannot be used. */
export type LocatedProjectFolders =
  | { folders: ProjectFolders; file?: ProjectFileName }
  | { issue: string };

/** Reads one file at the root of the repository; null when it does not exist. */
export type ProjectFileReader = (fileName: ProjectFileName) => Promise<string | null>;

/** A folder inside the repository: relative, forward slashes, no `.` or `..` segments. */
export function isRepositoryFolder(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0) return false;
  return value.split("/").every((segment) => FOLDER_SEGMENT.test(segment) && !RELATIVE_SEGMENTS.has(segment));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readXmlKeys(text: string, fileName: string): Record<string, unknown> {
  return Object.fromEntries(parseConfigXml(text, fileName).children.map((element) => [element.name, element.text]));
}

/** The folder of a key, without the `./` and the slashes people write around it. */
function readFolder(key: string, value: unknown): string {
  const folder = typeof value === "string" ? value.trim().replace(/^\.?\//, "").replace(/\/$/, "") : value;
  if (!isRepositoryFolder(folder)) {
    throw new ConfigModuleError(`"${key}" must be a folder inside the repository, such as "docs" or "site/docs"`);
  }
  return folder;
}

/** The layouts folder a project file names, or why it cannot be used. */
function readLayoutsFolder(value: unknown, file: string): Pick<ProjectFolders, "layoutsDir" | "layoutsIssue"> {
  if (value === undefined) return {};
  try {
    return { layoutsDir: readFolder(LAYOUTS_KEY, value) };
  } catch (error) {
    if (!(error instanceof ConfigModuleError)) throw error;
    return { layoutsIssue: { file, message: error.message } };
  }
}

/** The folders a project file names. Throws a ConfigModuleError that says what is wrong with it. */
export function parseProjectFile(text: string, fileName: string): ProjectFolders {
  const raw = XML_FILE.test(fileName) ? readXmlKeys(text, fileName) : parseConfigModule(text, fileName);
  if (!isRecord(raw) || (raw[DOCS_KEY] === undefined && raw[LAYOUTS_KEY] === undefined)) {
    throw new ConfigModuleError(`the file must set "${DOCS_KEY}" or "${LAYOUTS_KEY}"`);
  }
  return {
    docsDir: raw[DOCS_KEY] === undefined ? STANDARD_DOCS_DIR : readFolder(DOCS_KEY, raw[DOCS_KEY]),
    ...readLayoutsFolder(raw[LAYOUTS_KEY], fileName),
  };
}

/** Where a path written in the documentation is in the repository. */
export function resolveProjectPath(path: string, { docsDir, realPaths }: ProjectFolders): string {
  const isReal = realPaths && path.replace(/^\.?\//, "").startsWith(`${docsDir}/`);
  return isReal ? path : path.replace(STANDARD_DOCS_PREFIX, `${docsDir}/`);
}

/** The first text of a configuration that starts with `prefix`. */
function findText(value: unknown, prefix: string): string | undefined {
  if (typeof value === "string") return value.startsWith(prefix) ? value : undefined;
  if (typeof value !== "object" || value === null) return undefined;
  for (const child of Object.values(value)) {
    const found = findText(child, prefix);
    if (found) return found;
  }
  return undefined;
}

/**
 * In a docs folder inside the standard one, such as `gitpagedocs/docs`, the
 * path `gitpagedocs/docs/a.md` can be written by the generator, for
 * `gitpagedocs/docs/docs/a.md`, or by hand, for the file itself. The first one
 * of the configuration tells which, by existing.
 */
export async function settlePathStyle(
  folders: ProjectFolders,
  config: unknown,
  readText: (path: string) => Promise<string | null>,
): Promise<ProjectFolders> {
  const prefix = `${folders.docsDir}/`;
  const sample = STANDARD_DOCS_PREFIX.test(prefix.slice(0, -1)) ? findText(config, prefix) : undefined;
  if (!sample || (await readText(sample)) === null) return folders;
  return { ...folders, realPaths: true };
}

/**
 * The folders of a repository. Without a project file they are the standard
 * ones; a file that cannot be used is reported, never replaced by the standard
 * folders, which could show a documentation its author moved away from.
 */
export async function locateProjectFolders(readText: ProjectFileReader): Promise<LocatedProjectFolders> {
  const texts = await Promise.all(PROJECT_FILE_NAMES.map(readText));
  const found = texts.findIndex((text) => text !== null);
  const text = texts[found];
  if (typeof text !== "string") return { folders: STANDARD_PROJECT_FOLDERS };
  const file = PROJECT_FILE_NAMES[found];
  try {
    return { file, folders: parseProjectFile(text, file) };
  } catch (error) {
    if (!(error instanceof ConfigModuleError)) throw error;
    return { issue: `${file}: ${error.message}` };
  }
}
