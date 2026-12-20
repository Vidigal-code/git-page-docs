import fs from "node:fs/promises";
import path from "node:path";
import { STANDARD_DOCS_DIR, isConfigRecord, resolveProjectPath } from "@gitpagedocs/tools/config-format";
import { ConfigurationError } from "@gitpagedocs/tools/errors";
import { LANGS_DIRNAME } from "@gitpagedocs/tools/i18n";
import type { JsonRecord, LanguageEntries } from "../../generator.mjs";
import { readTextIfPresent } from "../files";
import { type SiteLanguage, listSiteLanguages } from "./site-languages";

/** The configuration of a site, inside its folder, as the CLI writes it. */
export const SITE_CONFIG_FILE = "config.json";
const JSON_EXTENSION = ".json";
const FILE_EXISTS = "EEXIST";

/** The site configuration of a project, as it is on disk. */
export interface SiteConfigFile {
  /** Path relative to the project, with forward slashes. */
  relativePath: string;
  config: JsonRecord;
  site: JsonRecord;
  languages: SiteLanguage[];
}

async function readJsonObject(filePath: string, label: string): Promise<JsonRecord | undefined> {
  const text = await readTextIfPresent(filePath);
  if (text === undefined) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new ConfigurationError(`${label} is not valid JSON (${(error as Error).message}). Fix the file and run the command again.`);
  }
  if (!isConfigRecord(parsed)) throw new ConfigurationError(`${label} does not hold a configuration. Fix the file and run the command again.`);
  return parsed;
}

/** `<docs folder>/config.json`: the site configuration the CLI edits in place. */
export class SiteConfig {
  private readonly relativePath: string;

  constructor(
    private readonly projectDir: string,
    private readonly docsFolder: string,
  ) {
    this.relativePath = `${docsFolder}/${SITE_CONFIG_FILE}`;
  }

  /** Nothing when the project has no site yet. */
  async read(): Promise<SiteConfigFile | undefined> {
    const config = await readJsonObject(path.join(this.projectDir, this.relativePath), this.relativePath);
    if (!config) return undefined;
    const site = isConfigRecord(config.site) ? config.site : {};
    return { relativePath: this.relativePath, config, site, languages: listSiteLanguages(site.languages, `${STANDARD_DOCS_DIR}/${LANGS_DIRNAME}`) };
  }

  /** Sets values of `site`, leaving every other value of the file as it is. */
  async writeSite(file: SiteConfigFile, changes: JsonRecord): Promise<void> {
    const config = { ...file.config, site: { ...file.site, ...changes } };
    await fs.writeFile(path.join(this.projectDir, this.relativePath), `${JSON.stringify(config, null, 2)}\n`, "utf-8");
  }

  writeLanguages(file: SiteConfigFile, languages: LanguageEntries): Promise<void> {
    return this.writeSite(file, { languages });
  }

  /**
   * Creates the file of a new language from the file of `source`, naming the
   * new language in it. Returns false when the file already exists or is a
   * script module: it is then left to its author.
   */
  async createLanguageFile(target: SiteLanguage, source: SiteLanguage | undefined): Promise<boolean> {
    if (!target.path.endsWith(JSON_EXTENSION)) return false;
    const targetPath = this.onDisk(target.path);
    const sourceBundle = source?.path.endsWith(JSON_EXTENSION) ? await readJsonObject(this.onDisk(source.path), source.path) : undefined;
    const langmenu = { ...(isConfigRecord(sourceBundle?.langmenu) ? sourceBundle.langmenu : {}), [target.code]: target.code };
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    try {
      await fs.writeFile(targetPath, `${JSON.stringify({ ...sourceBundle, langmenu }, null, 2)}\n`, { encoding: "utf-8", flag: "wx" });
      return true;
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === FILE_EXISTS) return false;
      throw error;
    }
  }

  /** Where a path written in the configuration is on disk. */
  private onDisk(configPath: string): string {
    return path.join(this.projectDir, resolveProjectPath(configPath, { docsDir: this.docsFolder }));
  }
}
