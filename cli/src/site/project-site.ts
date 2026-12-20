import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { MENU_LIST_KEY, MENU_LIST_KEYS, ROUTE_LIST_KEY, ROUTE_LIST_KEYS } from "@gitpagedocs/tools/config-format";
import { DEFAULT_LANGS_DIR } from "@gitpagedocs/tools/i18n";
import {
  DEFAULT_HIERARCHY,
  FALLBACK_LAYOUTS,
  LAYOUTS,
  buildLanguageArtifacts,
  buildMdRoute,
  buildRootConfig,
  createThemeTemplate,
  normalizeToOutputPath,
  versionDocPath,
  writeConfigOnlyOutput,
  type JsonRecord,
  type LanguageEntries,
  type Localized,
  type StoredConfig,
  type VersionEntry,
} from "../../generator.mjs";
import { type ExistingSite, type ExistingVersion, siteSettings } from "./existing-site";
import { keepSettings, keepVersionEntry, siteRepository } from "./kept-settings";
import type { Loss } from "./replacement";
import { listSiteLanguages, toEntries } from "./site-languages";
import { type SiteTarget, bundledVersions } from "./template-site";

/** One page of a documentation, in every language it was written in. */
export interface DocumentationPage {
  /** Name of its file, without the extension. */
  slug: string;
  titles: Localized;
  descriptions: Localized;
  /** The Markdown of the page, by language. */
  contents: Localized;
}

/** The documentation of a project, ready to be written as a site. */
export interface ProjectDocumentation {
  /** Name shown in the header of the site. */
  name: string;
  /** Languages the pages were written in; the first is the default of the site. */
  languages: string[];
  version: string;
  /** Day the version was written, as `yyyy-mm-dd`. */
  updateDate: string;
  pages: DocumentationPage[];
}

/** What the folder held before a documentation is written. */
export interface EarlierSite {
  existing?: ExistingSite;
  /** The earlier versions that stay listed after the new one. */
  kept: readonly VersionEntry[];
}

const MARKDOWN_EXTENSION = ".md";

/** How an existing documentation is read when a new version of the project is written next to it. */
interface EarlierVersions {
  /** Versions of the project itself that the site can still show. */
  shown: (ExistingVersion & { entry: VersionEntry })[];
  /** Versions that cannot be shown any more: gone, unreadable or written in an earlier format. */
  unreadable: ExistingVersion[];
  bundled: ExistingVersion[];
}

function earlierVersions(existing: ExistingSite | undefined): EarlierVersions {
  const isBundled = bundledVersions();
  const versions = existing?.versions ?? [];
  const own = versions.filter((version) => !isBundled(version));
  return {
    shown: own.filter((version): version is ExistingVersion & { entry: VersionEntry } => version.entry !== undefined),
    unreadable: own.filter((version) => version.entry === undefined),
    bundled: versions.filter(isBundled),
  };
}

/**
 * The versions of an earlier generation that can stay listed next to a new
 * one: every version of the project the site can still show. The bundled
 * documentation is never one of them.
 */
export function keptVersions(existing: ExistingSite | undefined, newVersion: string): VersionEntry[] {
  return earlierVersions(existing).shown.filter((version) => version.id !== newVersion).map((version) => version.entry);
}

/**
 * What writing a new version takes from a folder that already holds
 * documentation, `kept` being the earlier versions that stay listed.
 */
export function documentationLoss(existing: ExistingSite | undefined, newVersion: string, kept: readonly VersionEntry[]): Loss {
  const { shown, unreadable, bundled } = earlierVersions(existing);
  const ofProject = [...shown, ...unreadable];
  const staying = new Set(kept.map((entry) => entry.id));
  return {
    rewritten: ofProject.filter((version) => version.id === newVersion),
    removed: ofProject.filter((version) => version.id !== newVersion && !staying.has(version.id)),
    bundled,
  };
}

/**
 * The languages of the site: the ones the pages were written in are shown, in
 * their order. The others the CLI knows stay registered, switched off, and the
 * ones the person registered stay as they are.
 */
function siteLanguages(shipped: LanguageEntries, written: readonly string[], existing: ExistingSite | undefined): LanguageEntries {
  const registered = toEntries(listSiteLanguages(siteSettings(existing).languages, DEFAULT_LANGS_DIR));
  const known = Object.keys(registered).length > 0 ? registered : shipped;
  const entries: LanguageEntries = {};
  for (const language of written) entries[language] = { ...(known[language] ?? shipped[language]), enabled: true };
  for (const [language, entry] of Object.entries(known)) {
    if (!written.includes(language)) entries[language] = language in shipped ? { ...entry, enabled: false } : entry;
  }
  return entries;
}

/** The language the site opens in: the main one of the documentation, unless the person chose another one it is written in. */
function openingLanguage(written: readonly string[], existing: ExistingSite | undefined): string {
  const { defaultLanguage, languages } = siteSettings(existing);
  const [firstListed] = listSiteLanguages(languages, DEFAULT_LANGS_DIR);
  const chosen = defaultLanguage === firstListed?.code ? undefined : written.find((language) => language === defaultLanguage);
  return chosen ?? written[0];
}

/** Gives a text of a page to every language of the site: one it was not written in reads the main one. */
type Localizer = (texts: Localized) => Localized;

function pagePaths(page: DocumentationPage, { version, languages }: ProjectDocumentation): Localized {
  return Object.fromEntries(languages.map((language) => [language, versionDocPath(version, language, "md", `${page.slug}${MARKDOWN_EXTENSION}`)]));
}

function emptyLists(keys: readonly string[]): JsonRecord {
  return Object.fromEntries(keys.map((key) => [key, []]));
}

/** The configuration of the version: one Markdown route and one menu entry per page, in the order of the pages. */
function versionConfig(documentation: ProjectDocumentation, siteLanguageCodes: readonly string[]): JsonRecord {
  const [mainLanguage] = documentation.languages;
  const inEveryLanguage: Localizer = (texts) => Object.fromEntries(siteLanguageCodes.map((language) => [language, texts[language] ?? texts[mainLanguage]]));
  const pages = documentation.pages.map((page) => ({
    paths: inEveryLanguage(pagePaths(page, documentation)),
    titles: inEveryLanguage(page.titles),
    descriptions: inEveryLanguage(page.descriptions),
  }));
  const routes = pages.map(({ paths, titles, descriptions }, index) => buildMdRoute(documentation.version, index + 1, paths, titles, descriptions));
  const menus = pages.map(({ paths, titles }, index) => {
    const labels = siteLanguageCodes.map((language) => [language, { title: titles[language], pathClick: paths[language] }]);
    return { id: index + 1, ...Object.fromEntries(labels) };
  });
  return {
    ...emptyLists(ROUTE_LIST_KEYS),
    [ROUTE_LIST_KEY.md]: routes,
    pages: [],
    ...emptyLists(MENU_LIST_KEYS),
    [MENU_LIST_KEY.md]: menus,
    hierarchyPage: DEFAULT_HIERARCHY,
    hierarchyMenu: DEFAULT_HIERARCHY,
  };
}

/** What the configuration of the site is built from. */
interface SiteContents {
  target: SiteTarget;
  documentation: ProjectDocumentation;
  earlier: EarlierSite;
  languages: LanguageEntries;
}

function rootConfig({ target, documentation, earlier: { existing, kept }, languages }: SiteContents): StoredConfig {
  const repository = siteRepository(target.repository, existing);
  const built = buildRootConfig({
    useLocalLayoutConfig: target.localLayouts,
    layoutsDir: target.folders.layoutsFolder,
    githubOwner: repository?.owner,
    githubRepo: repository?.repo,
    languageToggles: languages,
  });
  const [newest] = built.versionControl.versions;
  const { name, version, updateDate } = documentation;
  const entry = keepVersionEntry({ ...newest, id: version, path: newest.path.replace(`/${newest.id}/`, `/${version}/`), updateDate }, existing);
  const site = {
    ...built.site,
    name,
    headerName: name,
    // The footer names what its link opens: without a repository that is not the project.
    ...(repository ? { footerLinkName: name } : {}),
    defaultLanguage: openingLanguage(documentation.languages, existing),
  };
  return keepSettings({ site, versionControl: { ...built.versionControl, versions: [entry, ...kept] } }, existing, {
    versions: true,
    languages: true,
    layouts: target.localLayouts !== undefined,
  });
}

async function writePages({ projectDir, folders }: SiteTarget, documentation: ProjectDocumentation): Promise<void> {
  for (const page of documentation.pages) {
    for (const language of documentation.languages) {
      const filePath = path.join(projectDir, normalizeToOutputPath(folders.docsFolder, pagePaths(page, documentation)[language]));
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, `${page.contents[language].trimEnd()}\n`, "utf-8");
    }
  }
}

/**
 * Writes the documentation of a project as a complete site: `config.json`,
 * `langs/`, `icon.svg` and `docs/versions/<version>/` with the configuration of
 * the version and one Markdown file per page and language. A site that is
 * already there keeps its settings, its texts and its icon.
 */
export async function writeProjectSite(target: SiteTarget, documentation: ProjectDocumentation, earlier: EarlierSite): Promise<void> {
  const { languageToggles, languageBundles } = buildLanguageArtifacts();
  const languages = siteLanguages(languageToggles, documentation.languages, earlier.existing);
  const artifacts = {
    rootConfig: rootConfig({ target, documentation, earlier, languages }),
    languageBundles,
    layoutsConfig: { layouts: LAYOUTS, fallbackLayoutIds: FALLBACK_LAYOUTS.map((layout) => layout.id) },
    versionConfigs: { [documentation.version]: versionConfig(documentation, Object.keys(languages)) },
    docs: {},
  };
  // Before the configuration that lists them, which is written last.
  await writePages(target, documentation);
  await writeConfigOnlyOutput({
    root: target.projectDir,
    pkgRoot: target.packageDir,
    outputDir: target.folders.docsFolder,
    layoutsDir: target.folders.layoutsFolder,
    artifacts,
    useLocalLayoutConfig: target.localLayouts ?? false,
    layouts: LAYOUTS,
    createThemeTemplate,
  });
}
