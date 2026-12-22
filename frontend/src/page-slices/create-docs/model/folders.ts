import { PROJECT_FILE_NAMES, STANDARD_DOCS_DIR, STANDARD_LAYOUTS_DIR, isRepositoryFolder } from "@gitpagedocs/tools/config-format";
import { StudioError, format, isFilePath, isJsonObject, type JsonObject, type Project } from "./project";

/** What a project calls the folder of its documentation and the folder of its layouts. */
export interface FolderNames {
  docs: string;
  layouts: string;
}

export const STANDARD_FOLDERS: Readonly<FolderNames> = { docs: STANDARD_DOCS_DIR, layouts: STANDARD_LAYOUTS_DIR };

/** The file at the root of a project that names its folders, as the studio writes it. */
export const PROJECT_FILE = PROJECT_FILE_NAMES[0];

/** The key of the project file that names each folder: the standard name the folder replaces. */
const KEYS: Readonly<Record<keyof FolderNames, string>> = STANDARD_FOLDERS;
const FOLDERS = Object.keys(KEYS) as (keyof FolderNames)[];

/** A folder without the `./` and the slashes people write around it. */
const tidy = (folder: string): string => folder.trim().replace(/^\.?\//, "").replace(/\/$/, "");

/** Whether a project can call a folder by a name: a folder inside the repository that the studio writes files under. */
const isFolderName = (name: string): boolean => isRepositoryFolder(name) && isFilePath(name);

/** What the project file says, when it can be read. */
function written(file: Project[string] | undefined): JsonObject | undefined {
  if (typeof file !== "string") return undefined;
  try {
    const value: unknown = JSON.parse(file);
    return isJsonObject(value) ? value : undefined;
  } catch (reason) {
    // A file that is not JSON names nothing; any other failure is not about what it says.
    if (reason instanceof SyntaxError) return undefined;
    throw reason;
  }
}

/** The names a project gives its folders: what its project file says, and the standard name for what it does not say. */
export function folderNames(files: Project): FolderNames {
  const named = written(files[PROJECT_FILE]) ?? {};
  const nameOf = (folder: keyof FolderNames): string => {
    const value = named[KEYS[folder]];
    const name = typeof value === "string" ? tidy(value) : "";
    return isFolderName(name) ? name : STANDARD_FOLDERS[folder];
  };
  return { docs: nameOf("docs"), layouts: nameOf("layouts") };
}

/**
 * The project with other names for its folders. Its files stay where the
 * studio reads them: the names are written in the project file, which says
 * only the ones that are not the standard, and are used when the documentation
 * is exported.
 */
export function withFolderNames(files: Project, names: FolderNames): Project {
  const tidied: FolderNames = { docs: tidy(names.docs), layouts: tidy(names.layouts) };
  const unfit = FOLDERS.find(folder => !isFolderName(tidied[folder]));
  if (unfit) throw new StudioError("invalidFolder", names[unfit]);
  if (tidied.docs === tidied.layouts) throw new StudioError("invalidFolder", tidied.layouts);
  const said = Object.fromEntries(FOLDERS.filter(folder => tidied[folder] !== STANDARD_FOLDERS[folder]).map(folder => [KEYS[folder], tidied[folder]]));
  const others = Object.fromEntries(Object.entries(files).filter(([path]) => path !== PROJECT_FILE));
  return Object.keys(said).length > 0 ? { ...others, [PROJECT_FILE]: format(said) } : others;
}

/** The files with each path as `nameOf` says it. Two files that would have one path are refused. */
function renamed(files: Project, nameOf: (path: string) => string): Project {
  const next: Project = {};
  for (const [path, body] of Object.entries(files)) {
    const name = nameOf(path);
    if (Object.hasOwn(next, name)) throw new StudioError("duplicateFile", name);
    next[name] = body;
  }
  return next;
}

/** A path with the folder that starts it under another name. The longest folder is looked for first, since one may be inside another. */
function inFolders(folders: ReadonlyArray<readonly [from: string, to: string]>): (path: string) => string {
  const longestFirst = [...folders].sort(([one], [other]) => other.length - one.length);
  return (path) => {
    const folder = longestFirst.find(([from]) => path.startsWith(from));
    return folder ? folder[1] + path.slice(folder[0].length) : path;
  };
}

/**
 * The files as they are exported: each folder under the name its project
 * gives it. The project file names a folder only once the project keeps
 * something in it: a site looks for a list of layouts in the folder it is
 * told, and says so when it finds none.
 */
export function exportedFiles(files: Project): Project {
  const names = folderNames(files);
  const isRenamed = (folder: keyof FolderNames): boolean => names[folder] !== STANDARD_FOLDERS[folder];
  if (!FOLDERS.some(isRenamed)) return files;
  const paths = Object.keys(files);
  const said = FOLDERS.filter(folder => isRenamed(folder) && paths.some(path => path.startsWith(`${STANDARD_FOLDERS[folder]}/`)));
  const others = Object.fromEntries(Object.entries(files).filter(([path]) => path !== PROJECT_FILE));
  const written = said.length > 0 ? { ...others, [PROJECT_FILE]: format(Object.fromEntries(said.map(folder => [KEYS[folder], names[folder]]))) } : others;
  return renamed(written, inFolders(said.map(folder => [`${STANDARD_FOLDERS[folder]}/`, `${names[folder]}/`] as const)));
}

/** The path from the first folder with a standard name on, for a file of a documentation kept inside other folders. */
function fromStandardFolder(path: string): string {
  const parts = path.split("/");
  const start = parts.findIndex(part => part === STANDARD_DOCS_DIR || part === STANDARD_LAYOUTS_DIR);
  return start < 0 ? path : parts.slice(start).join("/");
}

/** The file that names the folders of what is brought in: the one nearest to its root. Undefined when it has none. */
export function projectFileAmong(paths: readonly string[]): string | undefined {
  const [nearest] = paths.filter(path => path === PROJECT_FILE || path.endsWith(`/${PROJECT_FILE}`)).sort((one, other) => one.length - other.length);
  return nearest;
}

/**
 * Where the studio keeps each file of what is brought in: a documentation
 * inside other folders, as an archive of a repository has it, starts at its
 * own root, and the folders its project file names are read under the
 * standard names. `said` is what that file says.
 */
export function standardPlace(projectFile: string | undefined, said: Project[string] | undefined): (path: string) => string {
  if (projectFile === undefined) return fromStandardFolder;
  const base = projectFile.slice(0, -PROJECT_FILE.length);
  const names = folderNames({ [PROJECT_FILE]: said ?? "" });
  return inFolders([
    [projectFile, PROJECT_FILE],
    ...FOLDERS.map(folder => [`${base}${names[folder]}/`, `${STANDARD_FOLDERS[folder]}/`] as const),
  ]);
}
