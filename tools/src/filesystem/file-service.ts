import path from "node:path";
import type { Stats } from "node:fs";
import { readFile, writeFile, mkdir, readdir, stat, realpath, lstat } from "node:fs/promises";
import { RepositoryError, ValidationError } from "../errors/app-error";
import { isProtectedPath, type FileAccess } from "./protected-paths";

const DEFAULT_IGNORE = new Set([
  "node_modules", ".git", ".next", "out", "dist", "prebuilt", ".turbo", "coverage",
]);

export interface ListOptions {
  recursive?: boolean;
  maxEntries?: number;
}

export interface SearchOptions {
  /** Restrict to files whose path includes this substring (e.g. ".ts"). */
  extension?: string;
  maxResults?: number;
  maxFileBytes?: number;
}

/** A text file of the project with its content. */
export interface TextFile {
  path: string;
  content: string;
}

export interface ReadTextFilesOptions {
  /** Most files returned. */
  maxFiles?: number;
  /** Files larger than this are left out. */
  maxFileBytes?: number;
}

export interface SearchMatch {
  readonly file: string;
  readonly line: number;
  readonly text: string;
}

/** Extensions (lower-case, dot included) that `search()` scans by default. */
const TEXT_EXTENSIONS = new Set([
  ".md", ".markdown", ".mdx", ".txt", ".json", ".yml", ".yaml",
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs",
  ".css", ".scss", ".htm", ".html", ".svg", ".toml",
]);

/**
 * Whether a repo-relative file path carries a text extension. The suffix after
 * the last dot is compared, so a dotfile such as `.toml` counts and a dot in a
 * folder name (`dir.x/file`) does not.
 */
function isTextFile(file: string): boolean {
  const dot = file.lastIndexOf(".");
  return dot !== -1 && TEXT_EXTENSIONS.has(file.slice(dot).toLowerCase());
}

/** Line matches of `needle` (already lower-cased) in one file, at most `limit`. */
function collectLineMatches(file: string, content: string, needle: string, limit: number): SearchMatch[] {
  const found: SearchMatch[] = [];
  const lines = content.split("\n");
  for (let i = 0; i < lines.length && found.length < limit; i += 1) {
    if (lines[i].toLowerCase().includes(needle)) {
      found.push({ file, line: i + 1, text: lines[i].trim().slice(0, 240) });
    }
  }
  return found;
}

/** Plain UTF-16 code-unit order (the default `sort()` order), independent of locale. */
function compareCodeUnits(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

async function inspectExistingPath(absolute: string): Promise<Stats | undefined> {
  try {
    return await lstat(absolute);
  } catch (cause) {
    if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") return undefined;
    throw cause;
  }
}

function assertContained(root: string, absolute: string, requestedPath: string): void {
  const relative = path.relative(root, absolute);
  if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new ValidationError(`Path escapes the project root: ${requestedPath}`);
  }
}

function assertNotProtected(relativePath: string, access: FileAccess, requestedPath: string): void {
  if (isProtectedPath(relativePath, access)) {
    throw new ValidationError(`Access to a protected path is denied: ${requestedPath}`);
  }
}

interface ResolvedPath {
  absolute: string;
  symbolicLink: boolean;
}

/**
 * Root-bounded filesystem service. All paths are resolved relative to `root`
 * and may not escape it, and secret files, repository internals and (for
 * writing) workflow definitions are refused. The MCP server reads and writes
 * through it, and so does `docs` in the CLI.
 */
export class FileService {
  private readonly root: string;

  constructor(root: string) {
    this.root = path.resolve(root);
  }

  private resolveInside(relativePath: string): string {
    const abs = path.resolve(this.root, relativePath);
    assertContained(this.root, abs, relativePath);
    return abs;
  }

  private toRel(abs: string): string {
    return path.relative(this.root, abs).split(path.sep).join("/");
  }

  private async resolvePhysicalPath(relativePath: string, access: FileAccess = "read"): Promise<ResolvedPath> {
    const requested = this.resolveInside(relativePath);
    assertNotProtected(this.toRel(requested), access, relativePath);
    try {
      const root = await realpath(this.root);
      let ancestor = requested;
      const missing: string[] = [];
      let existing = await inspectExistingPath(ancestor);
      while (!existing) {
        const parent = path.dirname(ancestor);
        if (parent === ancestor) throw new RepositoryError(`Cannot resolve path: ${relativePath}`);
        missing.unshift(path.basename(ancestor));
        ancestor = parent;
        existing = await inspectExistingPath(ancestor);
      }
      const resolved = await realpath(ancestor).catch((cause) => {
        if (existing.isSymbolicLink()) {
          throw new ValidationError(`Cannot resolve symbolic link: ${relativePath}`, { cause });
        }
        throw cause;
      });
      assertContained(root, resolved, relativePath);
      const absolute = path.join(resolved, ...missing);
      assertNotProtected(path.relative(root, absolute), access, relativePath);
      return { absolute, symbolicLink: missing.length === 0 && existing.isSymbolicLink() };
    } catch (cause) {
      if (cause instanceof ValidationError || cause instanceof RepositoryError) throw cause;
      throw new RepositoryError(`Cannot resolve path: ${relativePath}`, { cause });
    }
  }

  private async resolveWritablePath(relativePath: string): Promise<string> {
    const resolved = await this.resolvePhysicalPath(relativePath, "write");
    if (resolved.symbolicLink) throw new ValidationError(`Cannot write through a symbolic link: ${relativePath}`);
    return resolved.absolute;
  }

  async list(relativeDir = ".", options: ListOptions = {}): Promise<string[]> {
    const { recursive = false, maxEntries = 2000 } = options;
    const start = this.resolveInside(relativeDir);
    const out: string[] = [];

    const walk = async (dir: string): Promise<void> => {
      if (out.length >= maxEntries) return;
      const resolved = await this.resolvePhysicalPath(this.toRel(dir));
      let entries: import("node:fs").Dirent[];
      try {
        entries = await readdir(resolved.absolute, { withFileTypes: true });
      } catch (cause) {
        throw new RepositoryError(`Cannot read directory: ${this.toRel(dir)}`, { cause });
      }
      for (const entry of entries) {
        if (DEFAULT_IGNORE.has(entry.name)) continue;
        if (out.length >= maxEntries) break;
        const abs = path.join(dir, entry.name);
        out.push(this.toRel(abs) + (entry.isDirectory() ? "/" : ""));
        if (recursive && entry.isDirectory()) await walk(abs);
      }
    };

    await walk(start);
    return out.sort(compareCodeUnits);
  }

  async read(relativePath: string, maxBytes = 512_000): Promise<string> {
    const { absolute: abs } = await this.resolvePhysicalPath(relativePath);
    const info = await stat(abs).catch((cause) => {
      throw new RepositoryError(`File not found: ${relativePath}`, { cause });
    });
    if (info.isDirectory()) throw new ValidationError(`Not a file: ${relativePath}`);
    if (info.size > maxBytes) {
      throw new ValidationError(`File too large (${info.size} bytes > ${maxBytes}): ${relativePath}`);
    }
    return readFile(abs, "utf8");
  }

  async write(relativePath: string, content: string): Promise<string> {
    const abs = await this.resolveWritablePath(relativePath);
    await mkdir(path.dirname(abs), { recursive: true });
    const target = await this.resolveWritablePath(relativePath);
    await writeFile(target, content, "utf8");
    return this.toRel(this.resolveInside(relativePath));
  }

  /** Directories are skipped; an explicit extension filter replaces the text-extension default. */
  private static isSearchable(entry: string, extension?: string): boolean {
    if (entry.endsWith("/")) return false;
    return extension ? entry.endsWith(extension) : isTextFile(entry);
  }

  /** File content for searching, or undefined when it is missing, too large or unreadable. */
  private async readForSearch(file: string, maxFileBytes: number): Promise<string | undefined> {
    try {
      return await this.read(file, maxFileBytes);
    } catch {
      return undefined;
    }
  }

  /**
   * The readable text files under `relativeDir` with their content. Protected,
   * oversized and unreadable files are left out, as in `search()`.
   */
  async readTextFiles(relativeDir = ".", options: ReadTextFilesOptions = {}): Promise<TextFile[]> {
    const { maxFiles = 1_000, maxFileBytes = 128_000 } = options;
    const entries = await this.list(relativeDir, { recursive: true, maxEntries: 5000 });
    const files: TextFile[] = [];

    for (const entry of entries) {
      if (files.length >= maxFiles) break;
      if (!FileService.isSearchable(entry)) continue;
      const content = await this.readForSearch(entry, maxFileBytes);
      if (content !== undefined) files.push({ path: entry, content });
    }
    return files;
  }

  async search(query: string, options: SearchOptions = {}): Promise<SearchMatch[]> {
    if (!query.trim()) throw new ValidationError("Search query must not be empty.");
    const { extension, maxResults = 200, maxFileBytes = 512_000 } = options;
    const files = await this.list(".", { recursive: true, maxEntries: 5000 });
    const matches: SearchMatch[] = [];
    const needle = query.toLowerCase();

    for (const file of files) {
      if (matches.length >= maxResults) break;
      if (!FileService.isSearchable(file, extension)) continue;
      const content = await this.readForSearch(file, maxFileBytes);
      if (content === undefined) continue;
      matches.push(...collectLineMatches(file, content, needle, maxResults - matches.length));
    }
    return matches;
  }
}
