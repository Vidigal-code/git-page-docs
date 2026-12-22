import { unzipSync } from "fflate";
import { registerPage } from "./containers";
import { PROJECT_FILE, STANDARD_FOLDERS, projectFileAmong, standardPlace } from "./folders";
import { StudioError, format, hasHiddenPart, isFilePath, isJsonObject, pageDirectory, readConfig, root, versionPath, type JsonValue, type Project } from "./project";
import type { Entries } from "./archives";

const MEBIBYTE = 1024 * 1024;
/** The most an import brings in: enough for a documentation, little enough for the memory of the page. */
const IMPORT_LIMIT = { megabytes: 32, files: 2000 } as const;
/** The most an archive weighs to be opened: it may hold a whole repository around the documentation that is taken from it. */
const ARCHIVE_MEGABYTES = 256;
const ZIP_ARCHIVE = /\.zip$/i;
/** The archives the studio writes and does not open. */
const OTHER_ARCHIVE = /\.(rar|7z)$/i;
/** The folder an archive made on a Mac adds beside what it packs. */
const MAC_FOLDER = "__MACOSX";

export function checkPath(path: string): string {
  if (!isFilePath(path)) throw new StudioError("invalidPath", path);
  return path;
}

export function decode(path: string, bytes: Uint8Array): string | Uint8Array {
  if (!/\.(md|txt|json|mmd|html?|xml|css|js|ts|svg|c|cpp|cs|go|java|py|rs)$/i.test(path)) return bytes;
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
}

export function encode(files: Project): Entries {
  const encoder = new TextEncoder();
  return Object.fromEntries(Object.entries(files).map(([name, body]) =>
    [checkPath(name), typeof body === "string" ? encoder.encode(body) : body]));
}

/** Files that come in together: how much each weighs, by its path, and how the ones that are wanted are read. */
interface Bundle {
  sizes: ReadonlyMap<string, number>;
  read: (wanted: ReadonlySet<string>) => Promise<Entries>;
}

/** Whether nothing is kept of a path: a hidden file or folder, or what a Mac adds to an archive. */
const isLeftOut = (path: string): boolean => hasHiddenPart(path) || path.split("/").includes(MAC_FOLDER);

/** A file that was picked alone is an archive by its name; one that came with its folder is a file of that folder. */
const isPickedAs = (file: File, kind: RegExp): boolean => !file.webkitRelativePath && kind.test(file.name);

/** The files that were picked or dropped as they are, each under the path it has in the folder it came with. */
function looseFiles(files: readonly File[]): Bundle {
  const picked = new Map<string, File>();
  for (const file of files) {
    const path = file.webkitRelativePath || file.name;
    if (picked.has(path)) throw new StudioError("duplicateFile", path);
    picked.set(path, file);
  }
  return {
    sizes: new Map([...picked].map(([path, file]) => [path, file.size])),
    read: async (wanted) => {
      const asked = [...picked].filter(([path]) => wanted.has(path));
      return Object.fromEntries(await Promise.all(asked.map(async ([path, file]) => [path, new Uint8Array(await file.arrayBuffer())] as const)));
    },
  };
}

/** What an archive holds. Nothing is unpacked before it is asked for: the archive first says what there is in it. */
async function archivedFiles(file: File): Promise<Bundle> {
  if (file.size > ARCHIVE_MEGABYTES * MEBIBYTE) throw new StudioError("archiveLimit", file.name, { megabytes: ARCHIVE_MEGABYTES });
  const data = new Uint8Array(await file.arrayBuffer());
  const sizes = new Map<string, number>();
  unzipSync(data, {
    filter: (entry) => {
      if (!entry.name.endsWith("/")) sizes.set(entry.name, entry.originalSize);
      return false;
    },
  });
  return { sizes, read: wanted => Promise.resolve(unzipSync(data, { filter: entry => wanted.has(entry.name) })) };
}

/** Whether a path is where a project keeps something of its own: a file of its documentation, of its layouts, or the file that names its folders. */
function isProjectPath(path: string): boolean {
  return path === PROJECT_FILE || Object.values(STANDARD_FOLDERS).some(folder => path.startsWith(`${folder}/`));
}

/**
 * What is brought into the studio, each file where the studio keeps it.
 * Hidden files are left out. A repository gives its documentation alone: its
 * settings, its pages, its layouts and the file that names its folders, read
 * under their standard names; only what is kept counts against the limits.
 */
export async function readFiles(input: File[]): Promise<Project> {
  const unreadable = input.find(file => isPickedAs(file, OTHER_ARCHIVE));
  if (unreadable) throw new StudioError("unreadableArchive", unreadable.name);
  const archives = input.filter(file => isPickedAs(file, ZIP_ARCHIVE));
  const bundles = [looseFiles(input.filter(file => !archives.includes(file))), ...await Promise.all(archives.map(archivedFiles))];
  const sizes = new Map<string, number>();
  for (const [path, size] of bundles.flatMap(bundle => [...bundle.sizes])) {
    if (isLeftOut(path)) continue;
    if (sizes.has(path)) throw new StudioError("duplicateFile", path);
    sizes.set(path, size);
  }
  const read = async (wanted: ReadonlySet<string>): Promise<Entries> => {
    const parts = await Promise.all(bundles.map(bundle => bundle.read(wanted)));
    return Object.fromEntries(parts.flatMap(part => Object.entries(part)));
  };

  const paths = [...sizes.keys()];
  const projectFile = projectFileAmong(paths);
  const said = projectFile === undefined ? undefined : decode(projectFile, (await read(new Set([projectFile])))[projectFile]);
  const place = standardPlace(projectFile, said);
  const isRepository = paths.some(path => place(path) === root);
  const wanted = isRepository ? paths.filter(path => isProjectPath(place(path))) : paths;
  const weight = wanted.reduce((total, path) => total + (sizes.get(path) ?? 0), 0);
  if (wanted.length > IMPORT_LIMIT.files || weight > IMPORT_LIMIT.megabytes * MEBIBYTE) throw new StudioError("importLimit", "", IMPORT_LIMIT);

  const files: Project = {};
  for (const [path, bytes] of Object.entries(await read(new Set(wanted)))) {
    const name = checkPath(place(path));
    if (Object.hasOwn(files, name)) throw new StudioError("duplicateFile", name);
    files[name] = decode(name, bytes);
  }
  return files;
}

/** Whether what is brought in is a whole documentation, which takes the place of the one being written. */
export function isWholeProject(incoming: Project): boolean {
  return Object.hasOwn(incoming, root);
}

/**
 * The documentation with what was brought in. A whole documentation takes its
 * place; anything else is added to it: a Markdown file as a page of the
 * language given, a file of the documentation at its own path, and any other
 * beside the pages.
 */
export function mergeFiles(project: Project, incoming: Project, language: string): Project {
  if (isWholeProject(incoming)) return incoming;
  let next = project;
  const base = pageDirectory(project, language);
  for (const [path, body] of Object.entries(incoming)) {
    const file = checkPath(base + path);
    if (isProjectPath(path)) {
      next = { ...next, [path]: body };
    } else if (/\.md$/i.test(path) && typeof body === "string") {
      const title = path.split("/").pop()!.slice(0, -3);
      next = registerPage(next, { title, language, body, file });
    } else {
      next = { ...next, [file]: body };
    }
  }
  return next;
}

/** The configurations a documentation cannot do without: its main one and the one of its version. */
function isRequired(files: Project, path: string): boolean {
  return path === root || path === versionPath(files);
}

/** Refuses a path that is no file of the documentation, or one it cannot do without. */
function checkRemovable(files: Project, path: string): void {
  if (!Object.hasOwn(files, path)) throw new StudioError("unknownPart", path);
  if (isRequired(files, path)) throw new StudioError("requiredFile", path);
}

export function removeFile(files: Project, path: string): Project {
  checkRemovable(files, path);
  return Object.fromEntries(Object.entries(files).filter(([name]) => name !== path));
}

/** A value in which every text that was one path is another. */
function withPath(value: JsonValue, from: string, to: string): JsonValue {
  if (value === from) return to;
  if (Array.isArray(value)) return value.map(item => withPath(item, from, to));
  if (isJsonObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withPath(item, from, to)]));
  return value;
}

/** Gives a file another path. What named it in the configurations names it where it is now. */
export function renameFile(files: Project, from: string, to: string): Project {
  if (to === from) return files;
  checkRemovable(files, from);
  if (Object.hasOwn(files, checkPath(to))) throw new StudioError("pageExists", to);
  const next: Project = { ...removeFile(files, from), [to]: files[from] };
  for (const path of [root, versionPath(files)]) {
    if (typeof next[path] === "string" && next[path].includes(JSON.stringify(from))) next[path] = format(withPath(readConfig(next, path), from, to));
  }
  return next;
}

type Picker = () => Promise<FileSystemDirectoryHandle>;
export async function exportFolder(files: Entries): Promise<void> {
  const browser = window as Window & { showDirectoryPicker?: Picker };
  if (!browser.showDirectoryPicker) throw new StudioError("folderExport");
  const parent = await browser.showDirectoryPicker();
  const target = await parent.getDirectoryHandle("docs-" + Date.now(), { create: true });
  for (const [path, bytes] of Object.entries(files)) {
    const parts = checkPath(path).split("/");
    const name = parts.pop()!;
    let dir = target;
    for (const part of parts) dir = await dir.getDirectoryHandle(part, { create: true });
    const handle = await dir.getFileHandle(name, { create: true });
    const stream = await handle.createWritable();
    await stream.write(new Uint8Array(bytes));
    await stream.close();
  }
}
