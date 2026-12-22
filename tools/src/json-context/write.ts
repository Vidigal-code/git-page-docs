import { resolveConfigExtends } from "../config-format/config-extends";
import { findMainConfigFile, isConfigRecord, readConfigFile, type ConfigRecord } from "../config-format/config-part";
import { ConfigModuleError } from "../config-format/parse-config-module";
import { STANDARD_DOCS_DIR, STANDARD_LAYOUTS_DIR, resolveProjectPath, settlePathStyle } from "../config-format/project-folders";
import { getEnabledLanguages, parseLanguageToggles } from "../i18n/language-bundles";
import { buildJsonContext, type JsonContextReader, type JsonContextVersion } from "./build";
import { jsonContextPath } from "./location";
import { readJsonContextSettings, type JsonContextSettings } from "./settings";

/** How the files of a project are read and written. */
export interface JsonContextFiles {
  /** Folder of the documentation inside the project; the standard one when left out. */
  docsDir?: string;
  /** Folder of the layouts of the project, when it keeps some; the standard one when left out. */
  layoutsDir?: string;
  /** The address the site is published at, when it is known: the pages are linked from it. */
  siteAddress?: string;
  /** Reads a file by its path in the project; null when it is not there or may not be read. */
  readText: JsonContextReader;
  writeText: (path: string, text: string) => Promise<void>;
}

/** Why a site got no JSON context. */
export type JsonContextSkip = "noSite" | "disabled" | "passwordProtected" | "noVersions";

/** What was written, or why nothing was. */
export interface JsonContextReport {
  /** The files written, by their path in the project. */
  files: string[];
  versions: string[];
  languages: string[];
  skipped?: JsonContextSkip;
}

const MAIN_CONFIG_BASE = "config";

const skippedFor = (reason: JsonContextSkip): JsonContextReport => ({ files: [], versions: [], languages: [], skipped: reason });

/** A configuration with the files it extends joined in; as it is written when one of them cannot be used. */
async function joined(config: ConfigRecord, path: string, readText: JsonContextReader): Promise<ConfigRecord> {
  try {
    return (await resolveConfigExtends(config, path, readText)).config;
  } catch (error) {
    if (!(error instanceof ConfigModuleError)) throw error;
    return config;
  }
}

/** Whether a site asks for a password before it shows its documentation. */
function asksForPassword(site: ConfigRecord): boolean {
  const access = isConfigRecord(site.docsAccess) ? site.docsAccess : {};
  return access.enabled === true && typeof access.publicKey === "string" && access.publicKey.trim().length > 0;
}

/** The versions a site lists, by how it lists them: the first one is the newest. */
function listedVersions(config: ConfigRecord): Pick<JsonContextVersion, "id" | "path">[] {
  const versions = isConfigRecord(config.versionControl) ? config.versionControl.versions : undefined;
  if (!Array.isArray(versions)) return [];
  return versions.flatMap((entry: unknown) => (isConfigRecord(entry) && typeof entry.id === "string" && typeof entry.path === "string" ? [{ id: entry.id, path: entry.path }] : []));
}

/** The configuration of a version; nothing when it is not there or cannot be read. */
async function readVersion({ id, path }: Pick<JsonContextVersion, "id" | "path">, readText: JsonContextReader): Promise<JsonContextVersion[]> {
  const text = await readText(path);
  const config = text === null ? null : readConfigFile(text, path);
  return isConfigRecord(config) ? [{ id, path, config: await joined(config, path, readText) }] : [];
}

function chosenVersions(config: ConfigRecord, { versions }: JsonContextSettings): Pick<JsonContextVersion, "id" | "path">[] {
  const listed = listedVersions(config);
  return versions === "all" ? listed : listed.slice(0, 1);
}

/** The layouts index of the project; nothing where it keeps none, or where the context does not list them. */
async function readLayouts(layoutsDir: string, { include }: JsonContextSettings, readText: JsonContextReader): Promise<unknown> {
  if (!include.layouts) return undefined;
  const found = await findMainConfigFile(`${layoutsDir}/${MAIN_CONFIG_BASE}`, readText);
  return found && isConfigRecord(found.config) ? joined(found.config, found.path, readText) : undefined;
}

function serialize(document: unknown, { indent }: JsonContextSettings): string {
  return `${JSON.stringify(document, null, indent)}\n`;
}

/**
 * Writes the JSON context of a site: one file for each language it shows, in
 * each version its settings choose. The files are open to everyone who reaches
 * the site, so a site that asks for a password gets none unless its settings
 * include the pages only some readers may open.
 */
export async function writeJsonContexts({ docsDir = STANDARD_DOCS_DIR, layoutsDir = STANDARD_LAYOUTS_DIR, siteAddress, readText, writeText }: JsonContextFiles): Promise<JsonContextReport> {
  const found = await findMainConfigFile(`${docsDir}/${MAIN_CONFIG_BASE}`, readText);
  if (!found || !isConfigRecord(found.config)) return skippedFor("noSite");
  const config = await joined(found.config, found.path, readText);
  const site = isConfigRecord(config.site) ? config.site : {};
  const settings = readJsonContextSettings(site.jsonContext);
  if (!settings.enabled) return skippedFor("disabled");
  if (asksForPassword(site) && !settings.include.protectedPages) return skippedFor("passwordProtected");

  // A configuration names its files from the standard folder, whatever the folder of the project is called.
  const folders = await settlePathStyle({ docsDir }, config, readText);
  const inProject = (path: string): string => resolveProjectPath(path, folders);
  const readDocument: JsonContextReader = (path) => readText(inProject(path));
  const versions = (await Promise.all(chosenVersions(config, settings).map((version) => readVersion(version, readDocument)))).flat();
  if (versions.length === 0) return skippedFor("noVersions");

  const languages = getEnabledLanguages(parseLanguageToggles(site.languages));
  const layouts = await readLayouts(layoutsDir, settings, readText);
  const files: string[] = [];
  for (const version of versions) {
    for (const language of languages) {
      const path = jsonContextPath(version.path, language, settings.fileName);
      if (!path) continue;
      const document = await buildJsonContext({ site: config, version, language, readText: readDocument, layouts, siteAddress }, settings);
      await writeText(inProject(path), serialize(document, settings));
      files.push(inProject(path));
    }
  }
  return { files, versions: versions.map((version) => version.id), languages };
}
