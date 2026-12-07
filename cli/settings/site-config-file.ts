import fs from "node:fs/promises";
import path from "node:path";
import { ConfigurationError, LANGS_DIRNAME, type LanguageEntries } from "@gitpagedocs/tools";
import { listSiteLanguages, type SiteLanguage } from "./site-languages";

/** Folder name the paths written in a configuration start with, whatever the docs folder is called. */
const STANDARD_DOCS_DIR = "gitpagedocs";
const SITE_CONFIG_FILENAME = "config.json";
const JSON_EXTENSION = ".json";

type JsonObject = Record<string, unknown>;

export interface SiteConfigFile {
  /** Path relative to the project root, with forward slashes. */
  relativePath: string;
  config: JsonObject;
  site: JsonObject;
  languages: SiteLanguage[];
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMissingFileError(error: unknown): boolean {
  return error instanceof Error && (error as NodeJS.ErrnoException).code === "ENOENT";
}

async function readJsonObject(filePath: string, label: string): Promise<JsonObject | null> {
  let text: string;
  try {
    text = await fs.readFile(filePath, "utf-8");
  } catch (error) {
    if (isMissingFileError(error)) return null;
    throw error;
  }
  try {
    const parsed: unknown = JSON.parse(text);
    if (isObject(parsed)) return parsed;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }
  throw new ConfigurationError(`${label} is not a valid JSON object. Fix the file and run the command again.`);
}

/** The site configuration the CLI edits: `<docs folder>/config.json`. */
export class SiteConfigRepository {
  private readonly relativePath: string;

  constructor(private readonly projectDir: string, private readonly docsDir: string) {
    this.relativePath = `${docsDir}/${SITE_CONFIG_FILENAME}`;
  }

  /** Where a path written in the configuration is on disk: the standard folder name stands for the docs folder. */
  private resolve(configPath: string): string {
    const prefix = `${STANDARD_DOCS_DIR}/`;
    const relative = configPath.startsWith(prefix) ? `${this.docsDir}/${configPath.slice(prefix.length)}` : configPath;
    return path.join(this.projectDir, relative);
  }

  /** Null when the project has no site configuration yet. */
  async read(): Promise<SiteConfigFile | null> {
    const config = await readJsonObject(path.join(this.projectDir, this.relativePath), this.relativePath);
    if (!config) return null;
    const site = isObject(config.site) ? config.site : {};
    return { relativePath: this.relativePath, config, site, languages: listSiteLanguages(site.languages, `${STANDARD_DOCS_DIR}/${LANGS_DIRNAME}`) };
  }

  /** Rewrites `site.languages`, leaving every other value of the file as it is. */
  async writeLanguages(file: SiteConfigFile, languages: LanguageEntries): Promise<void> {
    const config = { ...file.config, site: { ...file.site, languages } };
    await fs.writeFile(path.join(this.projectDir, this.relativePath), `${JSON.stringify(config, null, 2)}\n`, "utf-8");
  }

  /**
   * Creates the file of a new language from the file of `source`, naming the new
   * language in it. An existing file is never overwritten. Returns false when
   * the file is a script module or already exists: it is then left to its author.
   */
  async createLanguageFile(target: SiteLanguage, source: SiteLanguage | undefined): Promise<boolean> {
    if (!target.path.endsWith(JSON_EXTENSION)) return false;
    const targetPath = this.resolve(target.path);
    const sourceBundle = source?.path.endsWith(JSON_EXTENSION)
      ? await readJsonObject(this.resolve(source.path), source.path)
      : null;
    const langmenu = { ...(isObject(sourceBundle?.langmenu) ? sourceBundle.langmenu : {}), [target.code]: target.code };
    const bundle = { ...sourceBundle, langmenu };
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    try {
      await fs.writeFile(targetPath, `${JSON.stringify(bundle, null, 2)}\n`, { encoding: "utf-8", flag: "wx" });
      return true;
    } catch (error) {
      if (error instanceof Error && (error as NodeJS.ErrnoException).code === "EEXIST") return false;
      throw error;
    }
  }
}
