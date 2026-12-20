import { readdir } from "node:fs/promises";
import path from "node:path";
import { ConfigModuleError, ROUTE_LIST_KEYS, findMainConfigFile, findOutdatedConfigKeys, isConfigRecord, readConfigFile, resolveConfigExtends } from "@gitpagedocs/tools/config-format";
import { ConfigurationError } from "@gitpagedocs/tools/errors";
import { type JsonRecord, type VersionEntry, normalizeToOutputPath } from "../../generator.mjs";
import { isMissingFileError } from "../errors";
import { readTextIfPresent } from "../files";

const MAIN_CONFIG_BASE = "config";
const VERSIONS_FOLDER = "docs/versions";

/** One version of the documentation a folder already holds. */
export interface ExistingVersion {
  id: string;
  /** Its folder, relative to the project. */
  folder: string;
  /**
   * How the site lists it. Missing when the version cannot be shown any more:
   * its configuration is gone, cannot be read or is written in an earlier
   * format.
   */
  entry?: VersionEntry;
}

/** The configuration of a site, as the person left it. */
export interface ExistingConfig {
  /** Its file, relative to the project. */
  file: string;
  /** Written in an earlier format, which the site no longer reads. */
  outdated: boolean;
  /** What the file itself says. */
  own: JsonRecord;
  /** What the site reads: the same, with the files it extends joined in. */
  joined: JsonRecord;
}

/** The documentation a folder holds before a generation writes to it. */
export interface ExistingSite {
  versions: ExistingVersion[];
  /** Missing when the folder holds versions and no configuration. */
  config?: ExistingConfig;
}

type TextReader = (relativePath: string) => Promise<string | null>;

/** Whether the configuration of a site lists pages itself, besides the ones of its versions. */
function listsPages({ outdated, joined }: ExistingConfig): boolean {
  const lists = ROUTE_LIST_KEYS.map((key) => joined[key]);
  return !outdated && lists.some((pages) => Array.isArray(pages) && pages.length > 0);
}

/** Whether a folder holds a documentation the site can show: pages its configuration lists, or a version that is there and can be read. */
export function showsDocumentation(existing: ExistingSite | undefined): boolean {
  if (!existing) return false;
  const { config, versions } = existing;
  return versions.some((version) => version.entry !== undefined) || (config !== undefined && listsPages(config));
}

/** Whether a folder holds a documentation the site cannot show: in an earlier format, or with none of its versions in place. */
export function isOutOfReach(existing: ExistingSite): boolean {
  return existing.config?.outdated === true || (existing.versions.length > 0 && !showsDocumentation(existing));
}

/** What `site` of an existing configuration says; nothing for one in an earlier format, which is no longer read. */
export function siteSettings(existing: ExistingSite | undefined): JsonRecord {
  const config = existing?.config;
  return config && !config.outdated && isConfigRecord(config.joined.site) ? config.joined.site : {};
}

function projectReader(projectDir: string): TextReader {
  return async (relativePath) => (await readTextIfPresent(path.join(projectDir, relativePath))) ?? null;
}

function isVersionEntry(value: unknown): value is VersionEntry {
  return isConfigRecord(value) && typeof value.id === "string" && typeof value.path === "string";
}

/** The versions a site configuration in the current format lists; nothing for any other configuration. */
function listedVersions({ outdated, joined }: ExistingConfig): VersionEntry[] | undefined {
  const { versionControl } = joined;
  if (outdated || !isConfigRecord(versionControl) || !Array.isArray(versionControl.versions)) return undefined;
  return versionControl.versions.filter(isVersionEntry);
}

/**
 * The configuration of a site. One that cannot be read stops the command: a
 * generation that went on would replace everything it says, also that the
 * documentation is protected by a password.
 */
async function readExistingConfig(docsFolder: string, readText: TextReader): Promise<ExistingConfig | undefined> {
  const found = await findMainConfigFile(`${docsFolder}/${MAIN_CONFIG_BASE}`, readText);
  if (!found) return undefined;
  const { path: file, config: own } = found;
  const advice = "Fix it, or delete it to have a new one written, then run the command again.";
  if (!isConfigRecord(own)) throw new ConfigurationError(`${file} cannot be read. ${advice}`);
  try {
    const { config: joined } = await resolveConfigExtends(own, file, readText);
    return { file, outdated: findOutdatedConfigKeys(joined).length > 0, own, joined };
  } catch (error) {
    if (!(error instanceof ConfigModuleError)) throw error;
    throw new ConfigurationError(`${file} cannot be read: ${error.message}. ${advice}`, { cause: error });
  }
}

async function foldersIn(directory: string): Promise<string[]> {
  try {
    const entries = await readdir(directory, { withFileTypes: true });
    return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  } catch (error) {
    if (isMissingFileError(error)) return [];
    throw error;
  }
}

/** Whether the configuration of a version can still be shown by the site. */
async function isShown(entry: VersionEntry, docsFolder: string, readText: TextReader): Promise<boolean> {
  const configPath = normalizeToOutputPath(docsFolder, entry.path);
  const text = await readText(configPath);
  if (text === null) return false;
  const config = readConfigFile(text, configPath);
  return isConfigRecord(config) && findOutdatedConfigKeys(config).length === 0;
}

/** The site configuration of a folder, as far as a check-up needs it. */
export interface SiteConfigState {
  /** Its path, relative to the project. */
  file: string;
  /** It could be read in its format. */
  readable: boolean;
  /** Names it carries from an earlier format, the first few of them; with any, the site is not shown. */
  outdatedKeys: string[];
}

const SHOWN_OUTDATED_KEYS = 5;

/** Whether a documentation folder has a site configuration, and whether the site can show it. */
export async function inspectSiteConfig(projectDir: string, docsFolder: string): Promise<SiteConfigState | undefined> {
  const found = await findMainConfigFile(`${docsFolder}/${MAIN_CONFIG_BASE}`, projectReader(projectDir));
  if (!found) return undefined;
  const outdatedKeys = findOutdatedConfigKeys(found.config, SHOWN_OUTDATED_KEYS).map((key) => key.path);
  return { file: found.path, readable: isConfigRecord(found.config), outdatedKeys };
}

/**
 * What a documentation folder holds: its configuration and the versions it
 * lists. When the configuration is missing, or in an earlier format, the
 * version folders found on disk stand for the list, none of them listed.
 * Nothing is returned for a folder without documentation.
 */
export async function readExistingSite(projectDir: string, docsFolder: string): Promise<ExistingSite | undefined> {
  const readText = projectReader(projectDir);
  const versionsFolder = `${docsFolder}/${VERSIONS_FOLDER}`;
  const config = await readExistingConfig(docsFolder, readText);
  const listed = config && listedVersions(config);
  if (listed) {
    const versions = await Promise.all(
      listed.map(async (entry): Promise<ExistingVersion> => {
        const folder = path.posix.dirname(normalizeToOutputPath(docsFolder, entry.path));
        return { id: entry.id, folder, entry: (await isShown(entry, docsFolder, readText)) ? entry : undefined };
      }),
    );
    return { versions, config };
  }
  const onDisk = await foldersIn(path.join(projectDir, versionsFolder));
  if (!config && onDisk.length === 0) return undefined;
  return { versions: onDisk.map((id) => ({ id, folder: `${versionsFolder}/${id}` })), config };
}
