/**
 * A configuration made of several files. Any configuration file may name others
 * in `extends`; they are read, joined in the order they are named, and the keys
 * of the file itself are applied last. A named file may extend others too.
 */
import { isConfigRecord, mergeConfigParts, parseConfigPart, type ConfigRecord } from "./config-part";
import { ConfigModuleError } from "./parse-config-module";
import { readingOnce } from "./reading-once";

export const EXTENDS_KEY = "extends";

/** Reads the text of a file by the path the configuration gives it; `null` when it is not there. */
export type ConfigPartReader = (path: string) => Promise<string | null>;

export interface ResolvedConfig<T = unknown> {
  /** The configuration with every named file joined in, and without `extends`. */
  config: T;
  /** The named files that were read, in the order they were joined. */
  files: readonly string[];
}

/** How far a file can lead to other files, and how many files one configuration can name in all. */
export interface ExtendsLimits {
  maxDepth: number;
  maxFiles: number;
}

/** The limits of a configuration read by a browser, where every file is a request. */
export const DEFAULT_EXTENDS_LIMITS: Readonly<ExtendsLimits> = Object.freeze({ maxDepth: 4, maxFiles: 128 });

/** A file `extends` names, found by the caller. */
export interface NamedConfigPart {
  path: string;
  /**
   * What the file holds, when the caller reads it in a way of its own; `null`
   * when it cannot be read. Left out, the file is read from its text, in the
   * format its name tells.
   */
  read?: () => Promise<unknown>;
}

/** How a caller takes part in joining the files of its configuration. */
export interface ExtendsOptions extends Partial<ExtendsLimits> {
  /**
   * Finds a file that is named in a way of the caller's, as a language file
   * names another language by its code, or one whose format the caller reads
   * itself. `namedBy` is the file that has the name in its `extends`.
   * `undefined` leaves the name to be a path inside the folder of that file.
   */
  locatePart?: (name: string, namedBy: string) => NamedConfigPart | undefined;
}

const ANY_SCHEME = /^[a-z][a-z\d+.-]*:/i;

/**
 * Path of a file named by a configuration, resolved against the folder of the
 * configuration. Only a file inside that folder tree is accepted.
 */
export function resolveConfigRelativePath(configPath: string, file: string): string | undefined {
  const normalized = file.trim().replaceAll("\\", "/").replace(/^\.\//, "");
  const segments = normalized.split("/");
  const escapes = ANY_SCHEME.test(normalized) || normalized.startsWith("/") || segments.some((segment) => segment === ".." || segment === "");
  if (escapes) return undefined;
  const folder = configPath.includes("/") ? configPath.slice(0, configPath.lastIndexOf("/") + 1) : "";
  return `${folder}${normalized}`;
}

/** The paths `extends` names: one path or a list of them. */
function readExtends(value: unknown, configPath: string): string[] {
  const names = typeof value === "string" ? [value] : value;
  if (!Array.isArray(names) || !names.every((name): name is string => typeof name === "string")) {
    throw new ConfigModuleError(`"${EXTENDS_KEY}" of ${configPath} must be a path or a list of paths`);
  }
  return names;
}

/** What a file holds once the files it names are joined in, and which files those were. */
interface JoinedPart {
  record: ConfigRecord;
  files: readonly string[];
}

class ExtendsResolver {
  private named = 0;

  constructor(
    private readonly readText: ConfigPartReader,
    private readonly limits: ExtendsLimits,
    private readonly locatePart: ExtendsOptions["locatePart"],
  ) {}

  /** `chain` is the way from the first file down to this one. */
  async resolve(record: ConfigRecord, configPath: string, chain: readonly string[]): Promise<JoinedPart> {
    const { [EXTENDS_KEY]: named, ...own } = record;
    if (named === undefined) return { record: own, files: [] };
    const found = readExtends(named, configPath).map((name) => this.locate(name, configPath, chain));
    // Read together, joined in the order they were named.
    const parts = await Promise.all(found.map((part) => this.readPart(part, configPath, [...chain, part.path])));
    return {
      record: [...parts.map((part) => part.record), own].reduce<ConfigRecord>((joined, record) => mergeConfigParts(joined, record), {}),
      files: parts.flatMap((part) => part.files),
    };
  }

  private locate(name: string, configPath: string, chain: readonly string[]): NamedConfigPart {
    const part = this.locatePart?.(name, configPath) ?? this.inFolder(name, configPath);
    const start = chain.indexOf(part.path);
    if (start !== -1) throw new ConfigModuleError(`${part.path} extends itself (${[...chain.slice(start), part.path].join(" → ")})`);
    const { maxDepth, maxFiles } = this.limits;
    if (chain.length > maxDepth) throw new ConfigModuleError(`${chain[0]} leads to other files through more than ${maxDepth} levels of "${EXTENDS_KEY}"`);
    this.named += 1;
    if (this.named > maxFiles) throw new ConfigModuleError(`${chain[0]} names more than ${maxFiles} files in "${EXTENDS_KEY}"`);
    return part;
  }

  private inFolder(name: string, configPath: string): NamedConfigPart {
    const path = resolveConfigRelativePath(configPath, name);
    if (!path) throw new ConfigModuleError(`"${name}", named in "${EXTENDS_KEY}" of ${configPath}, must be a file inside the folder of ${configPath}`);
    return { path };
  }

  private async readPart(part: NamedConfigPart, namedBy: string, chain: readonly string[]): Promise<JoinedPart> {
    const held = await this.hold(part);
    if (held === null) throw new ConfigModuleError(`"${part.path}", named in "${EXTENDS_KEY}" of ${namedBy}, could not be read`);
    const { record, files } = await this.resolve(held, part.path, chain);
    return { record, files: [...files, part.path] };
  }

  /** The keys of a named file; `null` when it is not there. */
  private async hold({ path, read }: NamedConfigPart): Promise<ConfigRecord | null> {
    try {
      if (!read) {
        const text = await this.readText(path);
        return text === null ? null : parseConfigPart(text, path);
      }
      const held = await read();
      if (held === null || isConfigRecord(held)) return held;
      throw new ConfigModuleError(`${path} must hold keys, not a list or a single value`);
    } catch (error) {
      // The problem of a named file says which file it is.
      if (!(error instanceof ConfigModuleError) || error.message.startsWith(path)) throw error;
      throw new ConfigModuleError(`${path}: ${error.message}`);
    }
  }
}

/**
 * Joins the files a configuration names in `extends`. `configPath` is the path
 * of the configuration as `readText` understands it; the named files are
 * resolved against its folder. A configuration that names none is returned as
 * it is. Throws `ConfigModuleError` naming the file that could not be used.
 * The limits of `options` replace the default ones, for a tool that reads its
 * own files from disk.
 */
export async function resolveConfigExtends<T = unknown>(
  config: T,
  configPath: string,
  readText: ConfigPartReader,
  { locatePart, ...limits }: ExtendsOptions = {},
): Promise<ResolvedConfig<T>> {
  if (!isConfigRecord(config) || !Object.hasOwn(config, EXTENDS_KEY)) return { config, files: [] };
  // Share only the text so each inclusion gets its own mutable configuration.
  const resolver = new ExtendsResolver(readingOnce(readText), { ...DEFAULT_EXTENDS_LIMITS, ...limits }, locatePart);
  const { record, files } = await resolver.resolve(config, configPath, [configPath]);
  return { config: record as T, files };
}
