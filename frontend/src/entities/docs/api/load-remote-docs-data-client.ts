import { STANDARD_PROJECT_FOLDERS, expandSiteIcons, findMainConfigFile, locateProjectFolders, readConfigFile, resolveProjectPath, settlePathStyle, type ProjectFolders } from "@gitpagedocs/tools/config-format";
import type { ControlIconSettings } from "@/shared/lib/icons/resolve-control-icon";
import { mapWithLimit } from "@/shared/lib/map-with-limit";
import { setWhenRead } from "@/shared/lib/set-when-read";
import type {
  AuthConfig,
  BackToTopOptions,
  ConfigError,
  ContentTypeRouteConfig,
  GitPageDocsConfig,
  HeaderMenuItem,
  HierarchyConfig,
  LanguageCode,
  LoadedDocsData,
  LoadedPage,
  PathToPageEntry,
  PageCompositionConfig,
  RouteConfig,
  SiteBackgroundEffectsConfig,
  VersionEntry,
} from "@/entities/docs/model/types";
import { dedupeVersionEntriesById } from "../lib/dedupe-version-entries";
import { planLayouts } from "./layouts/plan-layouts";
import { readLayouts, type LoadedLayouts } from "./layouts/read-layouts";
import { CONFIG_BASE, DEFAULT_CONFIG_PATH, DEFAULT_HIERARCHY } from "@/shared/config/constants";
import {
  fetchRepoText,
  fetchUrlJson,
  fetchUrlText,
  fetchWithTimeout,
} from "@/shared/api/fetch-client";
import { withConfigDefaults } from "../lib/with-config-defaults";
import { expandVersionConfig } from "../lib/expand-version-config";
import { findConfigError } from "../lib/config-error";
import { FULLSCREEN_BY_DEFAULT } from "../lib/config/fullscreen-default";
import { localizeConfig } from "./config/localize-config";
import { joinConfigParts } from "./config/join-config-parts";
import { readRepositoryFile, type ProjectRepository } from "./io/project-repository";
import { readSiteFile } from "./io/site-files";
import { applyLanguageToggles } from "./utils/route-utils";
import { resolveDocumentUrl, type DocumentUrlContext } from "../lib/media/resolve-document-url";
import { jsonContextFolderAddresses } from "../lib/json-context/json-context-address";
import { documentPages, linkDocuments, type DocumentPages } from "../lib/markdown/document-links";
import { resolveMediaPaths } from "../lib/media/resolve-media-paths";
import { getPdfRoutes, isPdfRoute } from "../lib/pdf/validate-pdf-route";
import { loadCodeDocument } from "../lib/code/load-code-document";
import { getCodeRoutes, isCodeRoute } from "../lib/code/validate-code-route";
import { loadDownloadsDocument } from "../lib/downloads/load-downloads-document";
import { getDownloadsRoutes, isDownloadsRoute } from "../lib/downloads/validate-downloads-route";
import { loadLinksDocument } from "../lib/links/load-links-document";
import { getLinksRoutes, isLinksRoute } from "../lib/links/validate-links-route";
import { resolveHomeEmbedUrl } from "../lib/home/home-embed-url";
import { loadHomeDocument } from "../lib/home/load-home-document";
import { getHomeRoutes, isHomeRoute } from "../lib/home/validate-home-route";
import { loadMermaidDocument } from "../lib/mermaid/load-mermaid-document";
import { getMmdRoutes, isMmdRoute, type MmdContentRoute } from "../lib/mermaid/validate-mmd-route";
import { composePages } from "../model/compose-pages";

type VersionConfig = {
  auth?: AuthConfig;
  pages?: PageCompositionConfig[];
  routes?: RouteConfig[];
  menusHeader?: HeaderMenuItem[];
  routesMd?: ContentTypeRouteConfig[] | RouteConfig[];
  routesSourceViewer?: ContentTypeRouteConfig[];
  routesHtml?: ContentTypeRouteConfig[];
  routesVideo?: ContentTypeRouteConfig[];
  routesAudio?: ContentTypeRouteConfig[];
  routesPdf?: ContentTypeRouteConfig[];
  routesMmd?: ContentTypeRouteConfig[];
  routesCode?: ContentTypeRouteConfig[];
  routesDownloads?: ContentTypeRouteConfig[];
  routesLinks?: ContentTypeRouteConfig[];
  routesHome?: ContentTypeRouteConfig[];
  menusHeaderMd?: HeaderMenuItem[];
  menusHeaderSourceViewer?: HeaderMenuItem[];
  menusHeaderHtml?: HeaderMenuItem[];
  menusHeaderVideo?: HeaderMenuItem[];
  menusHeaderAudio?: HeaderMenuItem[];
  menusHeaderPdf?: HeaderMenuItem[];
  menusHeaderMmd?: HeaderMenuItem[];
  menusHeaderCode?: HeaderMenuItem[];
  menusHeaderDownloads?: HeaderMenuItem[];
  menusHeaderLinks?: HeaderMenuItem[];
  menusHeaderHome?: HeaderMenuItem[];
  hierarchyPage?: HierarchyConfig;
  hierarchyMenu?: HierarchyConfig;
};
export type SupportedLanguage = "en" | "pt" | "es";

/** Always asks the host, so a file just added or fixed is seen on the next visit. */
const requestFresh = (url: string): Promise<Response> => fetchWithTimeout(url, { cache: "no-store" });

/** The official layouts, for the pages that belong to no repository. */
export function loadStandaloneLayoutsAndThemes(): Promise<LoadedLayouts> {
  return readLayouts({ project: [], official: planLayouts({}, {}).official }, { readAddress: fetchUrlText, readPath: async () => null });
}

export interface OfficialSiteConfig extends ControlIconSettings {
  hideThemeSelector?: boolean;
  defaultTheme?: string;
  defaultThemeMode?: "light" | "dark";
  backToTop?: BackToTopOptions;
  backgroundEffects?: SiteBackgroundEffectsConfig;
  headerName?: string;
  iconPath?: string;
  name?: string;
  IconImageMenuHeaderImgWidth?: string | number;
  IconImageMenuHeaderImgHeight?: string | number;
  IconImageMenuHeaderLightImg?: string;
  IconImageMenuHeaderDarkImg?: string;
  IconImageMenuHeaderLight?: string;
  IconImageMenuHeaderDark?: string;
  IconImageMenuHeader?: string;
  IconImageMenuHeaderReactIcones?: boolean;
  IconImageMenuHeaderReactIconesTag?: string;
  IconImageMenuHeaderReactIconesTagColorDark?: string;
  IconImageMenuHeaderReactIconesTagColorLight?: string;
  IconImageMenuHeaderReactIconesTagSize?: string;
  langmenu?: Record<string, Record<string, string>>;
}

/**
 * Where the files of a documentation are kept: a repository on GitHub, or the
 * memory of the page that edits one. A documentation is loaded the same way
 * from either, since everything it is made of is asked of this.
 */
export interface DocsSource {
  /** The folders the documentation is in. */
  folders: ProjectFolders;
  /** The text of a file by its path; null when there is none. */
  readFile: (path: string) => Promise<string | null>;
  /** The same file as it is now: what decides how every other file is read is never an older copy. */
  readFreshFile: (path: string) => Promise<string | null>;
  /** Where the files a page links to (media, documents) are fetched from. */
  document: DocumentUrlContext;
  /** The layouts the documentation is drawn with. */
  loadLayouts: (site: GitPageDocsConfig["site"], folders: ProjectFolders) => Promise<LoadedLayouts>;
  /** What the loaded documentation says of where it came from. */
  repository: LoadedDocsData["activeRepository"];
  /** Draws a Markdown document in the place of the renderer of the site; it is given a text with nothing written in it too. */
  renderMarkdown?: (markdown: string) => string;
}

/** What of a documentation is loaded: the version and the language the reader asked for; without either, the ones of the documentation. */
export interface DocsSelection {
  versionId?: string;
  language?: SupportedLanguage;
}

/** How the files of a repository are read: from its hosts, or from wherever else they are kept. */
export interface RepositoryFiles {
  /** The text of a file by its path; null when the repository has none. */
  readFile: (path: string) => Promise<string | null>;
  /** The same file as it is now: what decides how every other file is read is never an older copy. */
  readFreshFile: (path: string) => Promise<string | null>;
  /** The text kept at an address a configuration writes; null when it cannot be read. */
  readAddress: (url: string) => Promise<string | null>;
}

/** The hosts of a repository on GitHub. */
function hostFiles(owner: string, repo: string): RepositoryFiles {
  return {
    readFile: (path) => fetchRepoText(owner, repo, path),
    readFreshFile: (path) => readRepositoryFile({ owner, repo }, path, requestFresh),
    readAddress: fetchUrlText,
  };
}

/**
 * The files of a repository a reader visits. The one the site was built from
 * is read from what its build kept, in one request, and its hosts are asked
 * only for what the build did not keep; any other one is read from its hosts.
 */
function visitedFiles(owner: string, repo: string): RepositoryFiles {
  const hosts = hostFiles(owner, repo);
  const keptOr = (askHosts: (path: string) => Promise<string | null>) => async (path: string): Promise<string | null> => {
    const kept = await readSiteFile({ owner, repo }, path);
    return kept === undefined ? askHosts(path) : kept;
  };
  return { readFile: keptOr(hosts.readFile), readFreshFile: keptOr(hosts.readFreshFile), readAddress: hosts.readAddress };
}

/** A repository on GitHub, read through its mirrors unless its files are kept elsewhere. */
function githubSource({ owner, repo, folders }: ProjectRepository, files: RepositoryFiles = hostFiles(owner, repo)): DocsSource {
  return {
    folders,
    readFile: files.readFile,
    readFreshFile: files.readFreshFile,
    document: { source: "remote", owner, repo },
    loadLayouts: (site, located) => readLayouts(planLayouts(site, located), { readAddress: files.readAddress, readPath: files.readFreshFile }),
    repository: { owner, repo, requested: true, hasGitPageDocs: true, source: "remote" },
  };
}

const OFFICIAL_SOURCE = githubSource({ owner: "Vidigal-code", repo: "git-page-docs", folders: STANDARD_PROJECT_FOLDERS });

/** Reads a path as the configuration writes it, from the folder the source keeps it in. */
function fetchProjectText({ readFile, folders }: DocsSource, path: string): Promise<string | null> {
  return readFile(resolveProjectPath(path, folders));
}

async function fetchProjectJson<T>({ readFile, folders }: DocsSource, path: string): Promise<T | null> {
  const location = resolveProjectPath(path, folders);
  const text = await readFile(location);
  return text ? readConfigFile(text, location) as T | null : null;
}

interface LocalizedRepoConfig {
  config: GitPageDocsConfig;
  source: DocsSource;
  /** Set when a file the configuration names in `extends` cannot be used. */
  configError?: ConfigError;
}

/** Reads the main configuration of a source and folds its language bundles in, and settles how its paths are read (null when it has none). */
async function fetchLocalizedRepoConfig(located: DocsSource): Promise<LocalizedRepoConfig | null> {
  // The main file can be written in any accepted format; the JSON one is asked for first.
  const found = await findMainConfigFile(CONFIG_BASE, (path) => fetchProjectText(located, path));
  const stored = found?.config as GitPageDocsConfig | null | undefined;
  if (!found || !stored) {
    return null;
  }
  const { config: rawConfig, configError } = await joinConfigParts(stored, found.path, (path) => fetchProjectText(located, path));
  const folders = await settlePathStyle(located.folders, rawConfig, located.readFreshFile);
  const source = { ...located, folders };
  const config = await localizeConfig(rawConfig, {
    readJson: (relativePath) => fetchProjectJson(source, relativePath),
    readText: (relativePath) => fetchProjectText(source, relativePath),
  });
  return { config, source, configError };
}

export async function fetchOfficialSiteConfig(): Promise<OfficialSiteConfig | null> {
  const { config } = await fetchLocalizedRepoConfig(OFFICIAL_SOURCE) ?? {};
  return config?.site ? expandSiteIcons(config.site) as OfficialSiteConfig : null;
}

export function parseSupportedLanguage(input: string | null | undefined): SupportedLanguage {
  if (input === "pt" || input === "es" || input === "en") {
    return input;
  }
  return "en";
}

function getLanguagesFromRecord(record: Record<LanguageCode, string> | undefined): LanguageCode[] {
  if (!record || typeof record !== "object") return [];
  return Object.keys(record);
}

function getAvailableLanguagesFromContent(
  sections: ContentSections,
  fallbackLanguage: LanguageCode,
): LanguageCode[] {
  const { routesMd, routesSourceViewer, routesHtml, routesVideo, routesAudio, routesPdf, routesMmd, routesCode, routesDownloads, routesHome, routesLinks } = sections;
  const mdPath = routesMd.find((route) => route.path && Object.keys(route.path).length > 0)?.path;
  if (mdPath) return getLanguagesFromRecord(mdPath);

  const sourceViewerTitle = routesSourceViewer.find((route) => route.title && Object.keys(route.title).length > 0)?.title;
  if (sourceViewerTitle) return getLanguagesFromRecord(sourceViewerTitle);

  const htmlPath = routesHtml.find((route) => route.path && Object.keys(route.path).length > 0)?.path;
  if (htmlPath) return getLanguagesFromRecord(htmlPath);

  const htmlUrl = routesHtml.find((route) => route.url && Object.keys(route.url).length > 0)?.url;
  if (htmlUrl) return getLanguagesFromRecord(htmlUrl);

  const videoPath = routesVideo.find((route) => route.video?.pathVideo)?.video?.pathVideo;
  if (videoPath) return getLanguagesFromRecord(videoPath);

  const audioPath = routesAudio.find((route) => {
    const audio = route.audio;
    return audio && "pathAudio" in audio && audio.pathAudio;
  })?.audio;
  if (audioPath && "pathAudio" in audioPath) return getLanguagesFromRecord(audioPath.pathAudio);

  const pdfLanguages = routesPdf.flatMap((route) => getLanguagesFromRecord(route.pdf?.pathPdf));
  if (pdfLanguages.length) return Array.from(new Set(pdfLanguages));

  const mmdPath = routesMmd.find((route) => route.path)?.path;
  if (mmdPath) return getLanguagesFromRecord(mmdPath);
  const codePath = routesCode.find((route) => route.path)?.path;
  if (codePath) return getLanguagesFromRecord(codePath);
  const downloadsPath = routesDownloads.find((route) => route.path)?.path;
  const linksPath = routesLinks.find((route) => route.path)?.path;
  if (downloadsPath) return getLanguagesFromRecord(downloadsPath);
  if (linksPath) return getLanguagesFromRecord(linksPath);
  const homePath = routesHome.find((route) => route.path)?.path;
  if (homePath) return getLanguagesFromRecord(homePath);

  return [fallbackLanguage];
}

function routeHasPath(route: ContentTypeRouteConfig | RouteConfig): route is ContentTypeRouteConfig & { path: Record<LanguageCode, string> } {
  return Boolean(route.path && Object.keys(route.path).length > 0);
}

function routeHasVideo(route: ContentTypeRouteConfig): route is ContentTypeRouteConfig & { video: NonNullable<ContentTypeRouteConfig["video"]> } {
  return Boolean(route.video?.pathVideo && route.video?.videoType);
}

function routeHasAudio(route: ContentTypeRouteConfig): route is ContentTypeRouteConfig & { audio: { audioType: Record<LanguageCode, string>; pathAudio: Record<LanguageCode, string> } } {
  const audio = route.audio;
  return Boolean(audio && "pathAudio" in audio && "audioType" in audio && audio.pathAudio && audio.audioType);
}

function resolveActiveVersion(
  versions: VersionEntry[],
  selectedVersionId: string | undefined,
  defaultVersionId: string | undefined,
): VersionEntry | undefined {
  if (!versions.length) {
    return undefined;
  }
  if (selectedVersionId) {
    const selected = versions.find((version) => version.id === selectedVersionId);
    if (selected) {
      return selected;
    }
  }
  if (defaultVersionId) {
    const preferred = versions.find((version) => version.id === defaultVersionId);
    if (preferred) {
      return preferred;
    }
  }
  return versions[0];
}

interface VersionConfigResult {
  config: VersionConfig | null;
  configError?: ConfigError;
}

/** Joins and expands a stored version configuration, or reports why it cannot be rendered. */
async function toVersionConfigResult(versionPath: string, found: FoundVersionConfig): Promise<VersionConfigResult> {
  const { config: stored, configError: partError } = await joinConfigParts(found.stored, found.location, found.readText);
  const configError = partError ?? findConfigError(versionPath, stored);
  return configError ? { config: null, configError } : { config: expandVersionConfig(stored) };
}

/** A version configuration as it is stored, where it was found and how the files it names are read. */
interface FoundVersionConfig {
  stored: VersionConfig;
  location: string;
  readText: (path: string) => Promise<string | null>;
}

async function loadVersionConfig(source: DocsSource, versionEntry: VersionEntry): Promise<VersionConfigResult> {
  const versionPath = versionEntry.path;
  if (!versionPath) {
    return { config: null };
  }

  if (/^https?:\/\//i.test(versionPath)) {
    const fetched = await fetchUrlJson<VersionConfig>(versionPath);
    return fetched ? toVersionConfigResult(versionPath, { stored: fetched, location: versionPath, readText: fetchUrlText }) : { config: null };
  }

  const normalizedPathCandidates = Array.from(
    new Set([versionPath, versionPath.replace(/^gitpagedocs\//, ""), versionPath.startsWith("docs/") ? `gitpagedocs/${versionPath}` : versionPath]),
  );
  for (const pathCandidate of normalizedPathCandidates) {
    const candidateConfig = await fetchProjectJson<VersionConfig>(source, pathCandidate);
    if (candidateConfig) {
      return toVersionConfigResult(versionPath, { stored: candidateConfig, location: pathCandidate, readText: (path) => fetchProjectText(source, path) });
    }
  }

  return { config: null };
}

/** The layouts of a repository, or the official ones when it has none or they are broken. */
export function loadLayoutsAndThemes({ site }: GitPageDocsConfig, repository: ProjectRepository): Promise<LoadedLayouts> {
  return githubSource(repository).loadLayouts(site, repository.folders);
}

/** Whether the documentation was found; `issue` says what is wrong with the project file that should lead to it. */
export type RepositoryDocs = { installed: true } | { installed: false; issue?: string };

/** Whether a repository has documentation in its standard folder, or in the one its project file names. */
export async function findRepositoryDocs(owner: string, repo: string): Promise<RepositoryDocs> {
  const files = visitedFiles(owner, repo);
  const located = await locateProjectFolders(files.readFreshFile);
  if ("issue" in located) {
    return { installed: false, issue: located.issue };
  }
  const configPath = resolveProjectPath(DEFAULT_CONFIG_PATH, located.folders);
  const found = await findMainConfigFile(resolveProjectPath(CONFIG_BASE, located.folders), files.readFile);
  if (found?.config) {
    return { installed: true };
  }
  return located.file ? { installed: false, issue: `${located.file}: ${found?.path ?? configPath} was not found or is not a valid configuration` } : { installed: false };
}

type ContentSections = {
  auth: AuthConfig | undefined;
  pageCompositions: PageCompositionConfig[];
  routesMd: Array<ContentTypeRouteConfig | RouteConfig>;
  routesSourceViewer: ContentTypeRouteConfig[];
  routesHtml: ContentTypeRouteConfig[];
  routesVideo: ContentTypeRouteConfig[];
  routesAudio: ContentTypeRouteConfig[];
  routesPdf: ContentTypeRouteConfig[];
  routesMmd: ContentTypeRouteConfig[];
  routesCode: ContentTypeRouteConfig[];
  routesDownloads: ContentTypeRouteConfig[];
  routesLinks: ContentTypeRouteConfig[];
  routesHome: ContentTypeRouteConfig[];
  menusHeaderMd: HeaderMenuItem[];
  menusHeaderSourceViewer: HeaderMenuItem[];
  menusHeaderHtml: HeaderMenuItem[];
  menusHeaderVideo: HeaderMenuItem[];
  menusHeaderAudio: HeaderMenuItem[];
  menusHeaderPdf: HeaderMenuItem[];
  menusHeaderMmd: HeaderMenuItem[];
  menusHeaderCode: HeaderMenuItem[];
  menusHeaderDownloads: HeaderMenuItem[];
  menusHeaderLinks: HeaderMenuItem[];
  menusHeaderHome: HeaderMenuItem[];
  hierarchyPage: HierarchyConfig;
  hierarchyMenu: HierarchyConfig;
};

type PageBuildContext = DocsSource & {
  availableLanguages: LanguageCode[];
  preferredLanguage: LanguageCode;
  pathToPageMap: Record<string, PathToPageEntry>;
  /** The pages the links of a text to other files lead to. */
  documents: DocumentPages;
};

/** Where the files a page links to (media, documents) are fetched from, in the folders the source settled on. */
function documentOf({ document, folders }: DocsSource): DocumentUrlContext {
  return { ...document, folders };
}

/** The first version-level list with entries, else the first root-level list that is set, else none. */
function pickSection<T>(versionCandidates: Array<T[] | undefined>, rootCandidates: Array<T[] | undefined>): T[] {
  const versionList = versionCandidates.find((candidate) => candidate?.length);
  if (versionList) {
    return versionList;
  }
  return rootCandidates.find((candidate) => candidate !== undefined && candidate !== null) ?? [];
}

/** The version-level value when it is set, else the root-level one. */
function overrideWhenSet<T>(versionValue: T | undefined, rootValue: T): T {
  if (versionValue) {
    return versionValue;
  }
  return rootValue;
}

/** Root config sections, each replaced by the active version's own when that version provides it. */
function resolveContentSections(config: GitPageDocsConfig, versionConfig: VersionConfig | null): ContentSections {
  const defaultHierarchy = DEFAULT_HIERARCHY as HierarchyConfig;
  const version: VersionConfig = versionConfig ?? {};
  return {
    auth: overrideWhenSet(version.auth, config.auth),
    pageCompositions: version.pages ?? config.pages ?? [],
    routesMd: pickSection<ContentTypeRouteConfig | RouteConfig>([version.routesMd, version.routes], [config.routesMd, config.routes]),
    routesSourceViewer: pickSection([version.routesSourceViewer], [config.routesSourceViewer]),
    routesHtml: pickSection([version.routesHtml], [config.routesHtml]),
    routesVideo: pickSection([version.routesVideo], [config.routesVideo]),
    routesAudio: pickSection([version.routesAudio], [config.routesAudio]),
    routesPdf: getPdfRoutes(pickSection([version.routesPdf], [config.routesPdf])),
    routesMmd: getMmdRoutes(pickSection([version.routesMmd], [config.routesMmd])),
    routesCode: getCodeRoutes(pickSection([version.routesCode], [config.routesCode])),
    routesDownloads: getDownloadsRoutes(pickSection([version.routesDownloads], [config.routesDownloads])),
    routesLinks: getLinksRoutes(pickSection([version.routesLinks], [config.routesLinks])),
    routesHome: getHomeRoutes(pickSection([version.routesHome], [config.routesHome])),
    menusHeaderMd: pickSection([version.menusHeaderMd, version.menusHeader], [config.menusHeaderMd, config.menusHeader]),
    menusHeaderSourceViewer: pickSection([version.menusHeaderSourceViewer], [config.menusHeaderSourceViewer]),
    menusHeaderHtml: pickSection([version.menusHeaderHtml], [config.menusHeaderHtml]),
    menusHeaderVideo: pickSection([version.menusHeaderVideo], [config.menusHeaderVideo]),
    menusHeaderAudio: pickSection([version.menusHeaderAudio], [config.menusHeaderAudio]),
    menusHeaderPdf: pickSection([version.menusHeaderPdf], [config.menusHeaderPdf]),
    menusHeaderMmd: pickSection([version.menusHeaderMmd], [config.menusHeaderMmd]),
    menusHeaderCode: pickSection([version.menusHeaderCode], [config.menusHeaderCode]),
    menusHeaderDownloads: pickSection([version.menusHeaderDownloads], [config.menusHeaderDownloads]),
    menusHeaderLinks: pickSection([version.menusHeaderLinks], [config.menusHeaderLinks]),
    menusHeaderHome: pickSection([version.menusHeaderHome], [config.menusHeaderHome]),
    hierarchyPage: overrideWhenSet(version.hierarchyPage, config.hierarchyPage ?? defaultHierarchy),
    hierarchyMenu: overrideWhenSet(version.hierarchyMenu, config.hierarchyMenu ?? defaultHierarchy),
  };
}

/** The selected language when the content offers it, else the site default when offered, else the first available. */
function resolvePreferredLanguage(availableLanguages: LanguageCode[], selectedLanguage: LanguageCode | undefined, defaultLanguage: LanguageCode): LanguageCode {
  if (selectedLanguage !== undefined && availableLanguages.includes(selectedLanguage)) {
    return selectedLanguage;
  }
  if (availableLanguages.includes(defaultLanguage)) {
    return defaultLanguage;
  }
  return availableLanguages[0] ?? "en";
}

function buildEffectiveConfig(config: GitPageDocsConfig, sections: ContentSections, preferredLanguage: LanguageCode): GitPageDocsConfig {
  const routesForConfig: RouteConfig[] = sections.routesMd.filter(routeHasPath).map((r) => ({ id: r.id, path: r.path }));
  return {
    ...config,
    auth: sections.auth,
    pages: sections.pageCompositions,
    // defaultTheme/defaultThemeMode stay as loaded: the repository's own values
    // win, and withConfigDefaults already backfilled them when absent. Forcing
    // the runtime site's defaults here would ignore a repository's fixed theme.
    site: {
      ...config.site,
      defaultLanguage: preferredLanguage,
    },
    routes: routesForConfig,
    menusHeader: sections.menusHeaderMd,
    routesMd: sections.routesMd,
    routesSourceViewer: sections.routesSourceViewer,
    routesHtml: sections.routesHtml,
    routesVideo: sections.routesVideo,
    routesAudio: sections.routesAudio,
    routesPdf: sections.routesPdf,
    routesMmd: sections.routesMmd,
    routesCode: sections.routesCode,
    routesDownloads: sections.routesDownloads,
    routesLinks: sections.routesLinks,
    routesHome: sections.routesHome,
    menusHeaderMd: sections.menusHeaderMd,
    menusHeaderSourceViewer: sections.menusHeaderSourceViewer,
    menusHeaderHtml: sections.menusHeaderHtml,
    menusHeaderVideo: sections.menusHeaderVideo,
    menusHeaderAudio: sections.menusHeaderAudio,
    menusHeaderPdf: sections.menusHeaderPdf,
    menusHeaderMmd: sections.menusHeaderMmd,
    menusHeaderCode: sections.menusHeaderCode,
    menusHeaderDownloads: sections.menusHeaderDownloads,
    menusHeaderLinks: sections.menusHeaderLinks,
    menusHeaderHome: sections.menusHeaderHome,
    hierarchyPage: sections.hierarchyPage,
    hierarchyMenu: sections.hierarchyMenu,
  };
}

function collectSortedRouteIds(sections: ContentSections): number[] {
  const routeLists: Array<Array<{ id: number }>> = [
    sections.routesMd,
    sections.routesSourceViewer,
    sections.routesHtml,
    sections.routesVideo,
    sections.routesAudio,
    sections.routesPdf,
    sections.routesMmd,
    sections.routesCode,
    sections.routesDownloads,
    sections.routesLinks,
    sections.routesHome,
  ];
  const allIds = new Set<number>();
  routeLists.forEach((routes) => routes.forEach((route) => allIds.add(route.id)));
  return Array.from(allIds).sort((a, b) => a - b);
}

/** Maps every available language's value (when set), under an optional key prefix, to the page. */
function registerLanguagePaths(
  ctx: PageBuildContext,
  valuesByLanguage: Record<LanguageCode, string>,
  pageIndex: number,
  contentType: PathToPageEntry["contentType"],
  keyPrefix = "",
): void {
  ctx.availableLanguages.forEach((lang) => {
    const value = valuesByLanguage[lang];
    if (value) ctx.pathToPageMap[`${keyPrefix}${value}`] = { pageIndex, contentType };
  });
}

/** Fetches one repository text file per available language; `render` maps the fetched body (null on failure) to page content. */
async function fetchTextByLanguage(
  ctx: PageBuildContext,
  pathsByLanguage: Record<LanguageCode, string>,
  missingPathContent: string,
  render: (text: string | null) => string,
): Promise<Record<LanguageCode, string>> {
  const contentByLanguage: Record<LanguageCode, string> = {};
  await Promise.all(
    ctx.availableLanguages.map(async (langCode) => {
      const relativePath = pathsByLanguage[langCode];
      if (!relativePath) {
        contentByLanguage[langCode] = missingPathContent;
        return;
      }
      contentByLanguage[langCode] = render(await fetchProjectText(ctx, relativePath));
    }),
  );
  return contentByLanguage;
}

const MD_MISSING_PATH_HTML = "<p>Missing language file path in config.</p>";
const MD_UNAVAILABLE_HTML = "<p>Unable to load remote markdown file.</p>";

interface MarkdownReader {
  /** Throws when what a text says of itself before its body, its front matter, cannot be read. */
  check: (markdown: string) => void;
  render: (markdown: string | null) => string;
}

/** What reads Markdown, asked for when a page is rendered here: what only reads the configuration never loads it. */
async function loadMarkdownReader({ renderMarkdown }: DocsSource): Promise<MarkdownReader> {
  const { markdownBody, markdownToHtml } = await import("./utils/markdown");
  return {
    check: markdownBody,
    render: renderMarkdown
      ? markdown => (markdown === null ? MD_UNAVAILABLE_HTML : renderMarkdown(markdown))
      : markdown => (markdown ? markdownToHtml(markdown) : MD_UNAVAILABLE_HTML),
  };
}

/**
 * Fetches each language's markdown once: the original text is kept (readable
 * files only) for the copy / download actions, and its HTML is rendered when
 * the page shows it, since a reader opens one page in one language. What is
 * wrong in a text is still known while the documentation is loaded.
 */
async function fetchMarkdownByLanguage(
  ctx: PageBuildContext,
  pathsByLanguage: Record<LanguageCode, string>,
): Promise<{ markdownByLanguage: Record<LanguageCode, string>; sourceByLanguage: Record<LanguageCode, string> }> {
  const markdownByLanguage: Record<LanguageCode, string> = {};
  const sourceByLanguage: Record<LanguageCode, string> = {};
  await Promise.all(
    ctx.availableLanguages.map(async (langCode) => {
      const relativePath = pathsByLanguage[langCode];
      if (!relativePath) {
        markdownByLanguage[langCode] = MD_MISSING_PATH_HTML;
        return;
      }
      // The reader arrives while the text is fetched, so the page waits for the slower of the two alone.
      const [markdown, { check, render }] = await Promise.all([fetchProjectText(ctx, relativePath), loadMarkdownReader(ctx)]);
      if (markdown) {
        check(markdown);
        sourceByLanguage[langCode] = markdown;
      }
      setWhenRead(markdownByLanguage, langCode, () => linkDocuments(render(markdown), { path: relativePath, language: langCode, pages: ctx.documents }));
    }),
  );
  return { markdownByLanguage, sourceByLanguage };
}

/** Every available language's value, falling back to `en`, then to `fallback`. */
function localizeByLanguage(valuesByLanguage: Record<LanguageCode, string>, languages: LanguageCode[], fallback: string): Record<LanguageCode, string> {
  const localized: Record<LanguageCode, string> = {};
  languages.forEach((lang) => {
    localized[lang] = valuesByLanguage[lang] ?? valuesByLanguage.en ?? fallback;
  });
  return localized;
}

async function loadMarkdownSection(
  ctx: PageBuildContext,
  routesMd: ContentSections["routesMd"],
  id: number,
  pageIndex: number,
): Promise<LoadedPage["md"]> {
  const mdRoute = routesMd.find((route) => route.id === id);
  if (!mdRoute || !routeHasPath(mdRoute)) {
    return undefined;
  }
  const { markdownByLanguage, sourceByLanguage } = await fetchMarkdownByLanguage(ctx, mdRoute.path);
  registerLanguagePaths(ctx, mdRoute.path, pageIndex, "md");
  return { routeId: id, config: mdRoute, markdownByLanguage, sourceByLanguage, fullscreenEnabled: mdRoute.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.md };
}

function resolveSourceViewerPath(rawPath: ContentTypeRouteConfig["sourceViewerPath"], preferredLanguage: LanguageCode): string {
  if (typeof rawPath === "string") {
    return rawPath;
  }
  return rawPath?.[preferredLanguage] ?? rawPath?.en ?? Object.values(rawPath ?? {})[0] ?? "";
}

function resolveSourceViewerSection(
  ctx: PageBuildContext,
  routesSourceViewer: ContentTypeRouteConfig[],
  id: number,
  pageIndex: number,
): LoadedPage["sourceViewer"] {
  const sourceViewerRoute = routesSourceViewer.find((route) => route.id === id && route.sourceViewer === true);
  if (!sourceViewerRoute) {
    return undefined;
  }
  const sourceViewerPath = resolveSourceViewerPath(sourceViewerRoute.sourceViewerPath, ctx.preferredLanguage);
  ctx.pathToPageMap[`page:${id}`] = { pageIndex, contentType: "source-viewer" };
  if (sourceViewerPath) ctx.pathToPageMap[`source-viewer:${sourceViewerPath}`] = { pageIndex, contentType: "source-viewer" };
  return {
    routeId: id,
    config: sourceViewerRoute,
    sourceViewerPath,
    fullscreenEnabled: sourceViewerRoute.fullscreenEnabled ?? false,
  };
}

async function loadHtmlSection(
  ctx: PageBuildContext,
  routesHtml: ContentTypeRouteConfig[],
  id: number,
  pageIndex: number,
): Promise<LoadedPage["html"]> {
  const htmlRoute = routesHtml.find((route) => route.id === id && (route.path || route.url));
  if (!htmlRoute) {
    return undefined;
  }
  let htmlByLanguage: Record<LanguageCode, string> = {};
  if (htmlRoute.path) {
    htmlByLanguage = await fetchTextByLanguage(ctx, htmlRoute.path, "<p>Missing HTML path.</p>", (html) => html ?? "<p>Unable to load remote HTML.</p>");
    registerLanguagePaths(ctx, htmlRoute.path, pageIndex, "html");
  } else if (htmlRoute.url) {
    ctx.availableLanguages.forEach((lang) => {
      htmlByLanguage[lang] = "";
    });
    registerLanguagePaths(ctx, htmlRoute.url, pageIndex, "html", "url:");
  }
  return {
    routeId: id,
    config: htmlRoute,
    htmlByLanguage,
    fullscreenEnabled: htmlRoute.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.html,
  };
}

function resolveVideoSection(
  ctx: PageBuildContext,
  routesVideo: ContentTypeRouteConfig[],
  selection: { id: number; pageIndex: number },
): LoadedPage["video"] {
  const { id, pageIndex } = selection;
  const videoRoute = routesVideo.find((route) => route.id === id && routeHasVideo(route));
  if (!videoRoute || !routeHasVideo(videoRoute)) {
    return undefined;
  }
  const videoTypeByLanguage = localizeByLanguage(videoRoute.video.videoType, ctx.availableLanguages, "youtube");
  const paths = localizeByLanguage(videoRoute.video.pathVideo, ctx.availableLanguages, "");
  const pathVideoByLanguage = resolveMediaPaths(paths, videoTypeByLanguage, documentOf(ctx));
  ctx.pathToPageMap[`page:${id}`] = { pageIndex, contentType: "video" };
  registerLanguagePaths(ctx, paths, pageIndex, "video");
  registerLanguagePaths(ctx, pathVideoByLanguage, pageIndex, "video");
  return {
    routeId: id,
    config: videoRoute,
    videoTypeByLanguage,
    pathVideoByLanguage,
    fullscreenEnabled: videoRoute.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.video,
  };
}

function resolveAudioSection(
  ctx: PageBuildContext,
  routesAudio: ContentTypeRouteConfig[],
  selection: { id: number; pageIndex: number },
): LoadedPage["audio"] {
  const { id, pageIndex } = selection;
  const audioRoute = routesAudio.find((route) => route.id === id && routeHasAudio(route));
  if (!audioRoute || !routeHasAudio(audioRoute)) {
    return undefined;
  }
  const audioTypeByLanguage = localizeByLanguage(audioRoute.audio.audioType, ctx.availableLanguages, "youtube");
  const paths = localizeByLanguage(audioRoute.audio.pathAudio, ctx.availableLanguages, "");
  const pathAudioByLanguage = resolveMediaPaths(paths, audioTypeByLanguage, documentOf(ctx));
  ctx.pathToPageMap[`page:${id}`] = { pageIndex, contentType: "audio" };
  registerLanguagePaths(ctx, paths, pageIndex, "audio");
  registerLanguagePaths(ctx, pathAudioByLanguage, pageIndex, "audio");
  return {
    routeId: id,
    config: audioRoute,
    audioTypeByLanguage,
    pathAudioByLanguage,
    fullscreenEnabled: audioRoute.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.audio,
  };
}

function resolvePdfSection(ctx: PageBuildContext, route: ContentTypeRouteConfig | undefined, pageIndex: number): LoadedPage["pdf"] {
  if (!isPdfRoute(route)) return undefined;
  const pathPdfByLanguage: Record<LanguageCode, string> = {};
  for (const language of ctx.availableLanguages) {
    const raw = route.pdf.pathPdf[language];
    const url = resolveDocumentUrl(raw, documentOf(ctx));
    pathPdfByLanguage[language] = url;
    if (url) {
      ctx.pathToPageMap[raw] = { pageIndex, contentType: "pdf" };
      ctx.pathToPageMap[url] = { pageIndex, contentType: "pdf" };
    }
  }
  ctx.pathToPageMap[`page:${route.id}`] = { pageIndex, contentType: "pdf" };
  return { routeId: route.id, config: route, pathPdfByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.pdf };
}

interface FileSection<T> {
  contentType: "mmd" | "code" | "downloads" | "home" | "links";
  load: (path: string, readText: (path: string) => Promise<string | null>) => Promise<T>;
}

/** The section of a one-file-per-language route: its document in every language, and its paths registered. */
async function loadFileSection<T>(ctx: PageBuildContext, route: MmdContentRoute, pageIndex: number, section: FileSection<T>) {
  const readText = (path: string) => fetchProjectText(ctx, path);
  const documents = await Promise.all(ctx.availableLanguages.map(async (language) => {
    const languagePath = route.path[language] ?? route.path.en ?? Object.values(route.path)[0];
    return [language, await section.load(languagePath, readText)] as const;
  }));
  ctx.pathToPageMap[`page:${route.id}`] = { pageIndex, contentType: section.contentType };
  registerLanguagePaths(ctx, route.path, pageIndex, section.contentType);
  return { routeId: route.id, config: route, documentByLanguage: Object.fromEntries(documents), fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT[section.contentType] };
}

async function loadMmdSection(ctx: PageBuildContext, route: ContentTypeRouteConfig | undefined, pageIndex: number): Promise<LoadedPage["mmd"]> {
  return isMmdRoute(route) ? loadFileSection(ctx, route, pageIndex, { contentType: "mmd", load: loadMermaidDocument }) : undefined;
}

async function loadCodeSection(ctx: PageBuildContext, route: ContentTypeRouteConfig | undefined, pageIndex: number): Promise<LoadedPage["code"]> {
  return isCodeRoute(route) ? loadFileSection(ctx, route, pageIndex, { contentType: "code", load: loadCodeDocument }) : undefined;
}

async function loadDownloadsSection(ctx: PageBuildContext, route: ContentTypeRouteConfig | undefined, pageIndex: number): Promise<LoadedPage["downloads"]> {
  if (!isDownloadsRoute(route)) return undefined;
  const resolveUrl = (file: string) => resolveDocumentUrl(file, documentOf(ctx));
  return loadFileSection(ctx, route, pageIndex, { contentType: "downloads", load: (path, readText) => loadDownloadsDocument(path, readText, resolveUrl) });
}

async function loadLinksSection(ctx: PageBuildContext, route: ContentTypeRouteConfig | undefined, pageIndex: number): Promise<LoadedPage["links"]> {
  return isLinksRoute(route) ? loadFileSection(ctx, route, pageIndex, { contentType: "links", load: loadLinksDocument }) : undefined;
}

async function loadHomeSection(ctx: PageBuildContext, route: ContentTypeRouteConfig | undefined, pageIndex: number): Promise<LoadedPage["home"]> {
  if (!isHomeRoute(route)) return undefined;
  const resolveUrl = (file: string) => resolveDocumentUrl(file, documentOf(ctx));
  return loadFileSection(ctx, route, pageIndex, { contentType: "home", load: (path, readText) => loadHomeDocument(path, readText, resolveUrl, resolveHomeEmbedUrl) });
}

/** One page per route id: each content type contributes its section and registers its paths. */
async function buildPage(ctx: PageBuildContext, sections: ContentSections, selection: { id: number; pageIndex: number }): Promise<LoadedPage> {
  const { id, pageIndex } = selection;
  const page: LoadedPage = { id };
  const md = await loadMarkdownSection(ctx, sections.routesMd, id, pageIndex);
  if (md) page.md = md;
  const sourceViewer = resolveSourceViewerSection(ctx, sections.routesSourceViewer, id, pageIndex);
  if (sourceViewer) page.sourceViewer = sourceViewer;
  const html = await loadHtmlSection(ctx, sections.routesHtml, id, pageIndex);
  if (html) page.html = html;
  const video = resolveVideoSection(ctx, sections.routesVideo, selection);
  if (video) page.video = video;
  const audio = resolveAudioSection(ctx, sections.routesAudio, selection);
  if (audio) page.audio = audio;
  const pdf = resolvePdfSection(ctx, sections.routesPdf.find((route) => route.id === id), pageIndex);
  if (pdf) page.pdf = pdf;
  const mmd = await loadMmdSection(ctx, sections.routesMmd.find((route) => route.id === id), pageIndex);
  if (mmd) page.mmd = mmd;
  const code = await loadCodeSection(ctx, sections.routesCode.find((route) => route.id === id), pageIndex);
  if (code) page.code = code;
  const downloads = await loadDownloadsSection(ctx, sections.routesDownloads.find((route) => route.id === id), pageIndex);
  if (downloads) page.downloads = downloads;
  const home = await loadHomeSection(ctx, sections.routesHome.find((route) => route.id === id), pageIndex);
  if (home) page.home = home;
  const links = await loadLinksSection(ctx, sections.routesLinks.find((route) => route.id === id), pageIndex);
  if (links) page.links = links;
  return page;
}

/** Pages read from the host at the same time: enough to be quick, few enough for none to wait until its time runs out. */
const PAGES_AT_ONCE = 6;

/**
 * Pages are read several at a time. Each notes its paths apart, and the notes
 * are joined in the order of the routes, so a path two routes share leads to
 * the later one whatever the order their files arrive in.
 */
async function buildPages(ctx: PageBuildContext, sections: ContentSections): Promise<LoadedPage[]> {
  const built = await mapWithLimit(collectSortedRouteIds(sections), PAGES_AT_ONCE, async (id, pageIndex) => {
    const pathToPageMap: Record<string, PathToPageEntry> = {};
    return { page: await buildPage({ ...ctx, pathToPageMap }, sections, { id, pageIndex }), pathToPageMap };
  });
  for (const { pathToPageMap } of built) Object.assign(ctx.pathToPageMap, pathToPageMap);
  return built.map(({ page }) => page);
}

/** Loads a documentation from where its files are kept; null when it has no main configuration. */
export async function loadSourceDocsData(located: DocsSource, { versionId: selectedVersionId, language: selectedLanguage }: DocsSelection): Promise<LoadedDocsData | null> {
  const loaded = await fetchLocalizedRepoConfig(located);
  if (!loaded) {
    return null;
  }
  const { config: localizedConfig, source, configError: partError } = loaded;
  // Backfill the `site` section so OLD config.json files inherit the current
  // config.json defaults (header control icons, en/pt/es langmenu, language).
  const rootConfigError = partError ?? findConfigError(DEFAULT_CONFIG_PATH, localizedConfig);
  const config = withConfigDefaults(localizedConfig);

  const versions = dedupeVersionEntriesById(config.versionControl?.versions ?? []);
  const activeVersion = resolveActiveVersion(versions, selectedVersionId, config.site.docsVersion);
  const activeVersionId = activeVersion?.id;
  const { config: versionConfig, configError: versionConfigError }: VersionConfigResult =
    activeVersion && !rootConfigError ? await loadVersionConfig(source, activeVersion) : { config: null };
  const sections = resolveContentSections(config, versionConfig);

  const availableLanguages = applyLanguageToggles(
    config,
    getAvailableLanguagesFromContent(
      sections,
      config.site.defaultLanguage,
    ),
  );
  const preferredLanguage = resolvePreferredLanguage(availableLanguages, selectedLanguage, config.site.defaultLanguage);
  const effectiveConfig = buildEffectiveConfig(config, sections, preferredLanguage);

  const sourcePaths: Record<string, PathToPageEntry> = {};
  const documents = documentPages([
    ...sections.routesMd, ...sections.routesHtml, ...sections.routesMmd, ...sections.routesCode, ...sections.routesDownloads, ...sections.routesHome, ...sections.routesLinks,
    ...sections.routesPdf, ...sections.routesVideo, ...sections.routesAudio,
  ]);
  // The layouts are asked for while the pages are read: neither waits for the other.
  const [sourcePages, layouts] = await Promise.all([
    buildPages({ ...source, availableLanguages, preferredLanguage, pathToPageMap: sourcePaths, documents }, sections),
    source.loadLayouts(effectiveConfig.site, source.folders),
  ]);
  const { pages, pathToPageMap } = composePages({ pages: sourcePages, pathToPageMap: sourcePaths, definitions: sections.pageCompositions });
  const docs = pages
    .filter((page) => page.md)
    .map((page) => ({
      routeId: page.id,
      markdownByLanguage: page.md!.markdownByLanguage,
    }));

  return {
    config: effectiveConfig,
    docs,
    pages,
    pathToPageMap,
    showRepositorySearchHome: false,
    availableVersions: versions,
    activeVersionId,
    activeVersion,
    activeRepository: source.repository,
    availableLanguages,
    jsonContextFolders: jsonContextFolderAddresses(activeVersion?.path, availableLanguages, documentOf(source)),
    ...layouts,
    configError: rootConfigError ?? versionConfigError,
  };
}

/**
 * Loads the documentation of a repository, asking `files` for everything it
 * is made of. Null when the repository has none that can be read.
 */
export async function loadRepositoryDocsData(
  { owner, repo }: Pick<ProjectRepository, "owner" | "repo">,
  files: RepositoryFiles,
  selection: DocsSelection = {},
): Promise<LoadedDocsData | null> {
  const located = await locateProjectFolders(files.readFreshFile);
  if ("issue" in located) {
    return null;
  }
  return loadSourceDocsData(githubSource({ owner, repo, folders: located.folders }, files), selection);
}

export function loadRemoteDocsData(
  owner: string,
  repo: string,
  selectedVersionId?: string,
  selectedLanguage: SupportedLanguage = "en",
): Promise<LoadedDocsData | null> {
  return loadRepositoryDocsData({ owner, repo }, visitedFiles(owner, repo), { versionId: selectedVersionId, language: selectedLanguage });
}
