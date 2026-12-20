import { isConfigRecord } from "@gitpagedocs/tools/config-format";
import { type JsonRecord, type RootConfig, type StoredConfig, type VersionEntry, buildRootConfig } from "../../generator.mjs";
import { type Repository, githubRepositoryOf } from "../publish/git";
import { type ExistingConfig, type ExistingSite, siteSettings } from "./existing-site";

/** The names a generation gives a site. */
const NAMES = ["name", "headerName", "footerLinkName"] as const;
/** The links of a site to the repository it is written for. */
const LINKS = ["projectLink", "footerLinkUrl", "rendering"] as const;
const LANGUAGES = ["languages", "defaultLanguage"] as const;
const LAYOUT_SOURCE = ["layoutsConfigPathOfficial", "layoutsConfigPath", "layoutsConfigPathTemplates"] as const;
/** The address of the official layouts, which a site may give as another one. */
const OFFICIAL_LAYOUTS = ["layoutsConfigPathOfficialUrl", "layoutsConfigPathTemplatesOfficial"] as const;
const VERSION_LINKS = ["projectLink", "sourceViewerPath"] as const;

/** What a run decides about a site, whatever the site said before. */
export interface RunDecisions {
  /** The versions it lists. */
  versions: boolean;
  /** The languages it shows and the one it opens in. */
  languages: boolean;
  /** Where its layouts come from. */
  layouts: boolean;
}

/** Where a site reads its layouts from: the official ones, a folder of the project, or an address the person gave. */
export type LayoutSource = "official" | "project" | "elsewhere";

function recordOf(value: unknown): JsonRecord {
  return isConfigRecord(value) ? value : {};
}

function pick(values: JsonRecord, keys: readonly string[]): JsonRecord {
  return Object.fromEntries(keys.map((key) => [key, values[key]]));
}

/** The repositories the versions of a site were written for, in the order the site lists them; the official one stands for none. */
function repositoriesOf(existing: ExistingSite | undefined): Repository[] {
  const [{ projectLink: official }] = buildRootConfig().versionControl.versions;
  const links = new Set((existing?.versions ?? []).map(({ entry }) => entry?.projectLink));
  return [...links].flatMap((link) => (typeof link === "string" && link !== official ? (githubRepositoryOf(link) ?? []) : []));
}

/** The repository a site is written for: the one the run names, or else the one it already has. */
export function siteRepository(named: Repository | undefined, existing: ExistingSite | undefined): Repository | undefined {
  return named ?? repositoriesOf(existing)[0];
}

/** What a generation writes for each repository a site may have been written for, with each source of the layouts. */
function generatedBefore(existing: ExistingSite, layoutsDir?: string): RootConfig[] {
  return [undefined, ...repositoriesOf(existing)].flatMap((repository) =>
    [false, true].map((useLocalLayoutConfig) => buildRootConfig({ useLocalLayoutConfig, layoutsDir, githubOwner: repository?.owner, githubRepo: repository?.repo })),
  );
}

/** The keys nobody changed: the ones that are missing and the ones that are still as a generation wrote them. */
function untouched(keys: readonly string[], present: JsonRecord, generated: readonly JsonRecord[]): string[] {
  return keys.filter((key) => present[key] === undefined || generated.some((values) => values[key] === present[key]));
}

/** The links of an entry of the list of versions that follow the repository of the run: the ones nobody changed. */
function followedLinks(entry: JsonRecord, built: VersionEntry, generated: readonly RootConfig[]): JsonRecord {
  const written = generated.map(({ versionControl }) => ({ ...versionControl.versions[0] }));
  return pick({ ...built }, untouched(VERSION_LINKS, entry, written));
}

/** The list of versions of a site that goes on with the ones it has. One that is kept in another file, which this one extends, stays there. */
function goOnWithVersions({ own }: ExistingConfig, built: RootConfig, generated: readonly RootConfig[]): Pick<StoredConfig, "versionControl"> {
  const versionControl = recordOf(own.versionControl);
  const { versions } = versionControl;
  if (!Array.isArray(versions)) return {};
  const [current] = built.versionControl.versions;
  return { versionControl: { ...versionControl, versions: versions.map((entry: unknown) => (isConfigRecord(entry) ? { ...entry, ...followedLinks(entry, current, generated) } : entry)) } };
}

/** A configuration in an earlier format is written anew: only the protection of the documentation, which never changed its name, is taken from it. */
function keepProtection(built: RootConfig, { joined }: ExistingConfig): RootConfig {
  const { docsAccess } = recordOf(joined.site);
  return docsAccess === undefined ? built : { ...built, site: { ...built.site, docsAccess } };
}

/**
 * The configuration of a site that is written again: everything the person
 * has in it stays, down to the settings that were taken out. Only what the
 * run decides changes, with the names and the links nobody changed since a
 * generation wrote them.
 */
export function keepSettings(built: RootConfig, existing: ExistingSite | undefined, decided: RunDecisions): StoredConfig {
  const config = existing?.config;
  if (!config) return built;
  if (config.outdated) return keepProtection(built, config);
  const { own } = config;
  const generated = generatedBefore(existing);
  const followed = [...NAMES, ...LINKS, ...(decided.layouts ? OFFICIAL_LAYOUTS : [])];
  const changed = [
    ...untouched(followed, siteSettings(existing), generated.map(({ site }) => site)),
    ...(decided.languages ? LANGUAGES : []),
    ...(decided.layouts ? LAYOUT_SOURCE : []),
  ];
  return {
    ...own,
    site: { ...recordOf(own.site), ...pick(built.site, changed) },
    ...(decided.versions ? { versionControl: { ...recordOf(own.versionControl), versions: built.versionControl.versions } } : goOnWithVersions(config, built, generated)),
  };
}

/** The entry of a version that is written again: what the person added to it stays. */
export function keepVersionEntry(built: VersionEntry, existing: ExistingSite | undefined): VersionEntry {
  const entry = existing?.versions.find((version) => version.id === built.id)?.entry;
  if (!existing || !entry) return built;
  return { ...entry, path: built.path, updateDate: built.updateDate, ...followedLinks({ ...entry }, built, generatedBefore(existing)) };
}

/** Where a site that exists reads its layouts from; `layoutsFolder` is the folder of the project they are kept in. */
export function layoutSourceOf(existing: ExistingSite | undefined, layoutsFolder: string): LayoutSource {
  const { layoutsConfigPathOfficial, layoutsConfigPath = "" } = siteSettings(existing);
  if (!existing || layoutsConfigPathOfficial !== false) return "official";
  return generatedBefore(existing, layoutsFolder).some(({ site }) => site.layoutsConfigPath === layoutsConfigPath) ? "project" : "elsewhere";
}
