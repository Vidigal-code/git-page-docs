import { expandSiteIcons } from "@gitpagedocs/tools/config-format";
import { buildFallbackLayoutsAndThemes } from "@/entities/docs/lib/fallback-layouts";
import type { ControlIconSettings } from "@/shared/lib/icons/resolve-control-icon";
import { ensureTrailingSlash, toRawGithubUrl } from "@/shared/lib/remote/github-url";
import type {
  AuthConfig,
  BackToTopOptions,
  ConfigError,
  ContentTypeRouteConfig,
  GitPageDocsConfig,
  HeaderMenuItem,
  HierarchyConfig,
  LanguageCode,
  LayoutItem,
  LayoutsConfig,
  LoadedDocsData,
  LoadedPage,
  PathToPageEntry,
  PageCompositionConfig,
  RouteConfig,
  ThemeTemplate,
  SiteBackgroundEffectsConfig,
  VersionEntry,
} from "@/entities/docs/model/types";
import { dedupeVersionEntriesById } from "../lib/dedupe-version-entries";
import {
  LAYOUTS_CONFIG_CANDIDATES,
  LAYOUTS_DIR_CANDIDATES,
  OFFICIAL_LAYOUTS_CONFIG_URL,
  OFFICIAL_LAYOUTS_CONFIG_URLS,
  OFFICIAL_LAYOUTS_TEMPLATES_URL,
} from "@/shared/config/remote-urls";
import { buildRemoteTemplateUrl, templatesBaseFromConfigUrl } from "./layouts/remote-template-urls";
import { DEFAULT_CONFIG_PATH, DEFAULT_HIERARCHY } from "@/shared/config/constants";
import {
  fetchRepoText,
  fetchRepoJson,
  fetchUrlJson,
} from "@/shared/api/fetch-client";
import { withConfigDefaults } from "../lib/with-config-defaults";
import { expandVersionConfig } from "../lib/expand-version-config";
import { findConfigError } from "../lib/config-error";
import { localizeConfig } from "./config/localize-config";
import { applyLanguageToggles } from "./utils/route-utils";
import { markdownToHtml } from "./utils/markdown";
import { resolveDocumentUrl } from "../lib/media/resolve-document-url";
import { resolveMediaPaths } from "../lib/media/resolve-media-paths";
import { getPdfRoutes, isPdfRoute } from "../lib/pdf/validate-pdf-route";
import { loadCodeDocument } from "../lib/code/load-code-document";
import { getCodeRoutes, isCodeRoute } from "../lib/code/validate-code-route";
import { loadDownloadsDocument } from "../lib/downloads/load-downloads-document";
import { getDownloadsRoutes, isDownloadsRoute } from "../lib/downloads/validate-downloads-route";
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
  menusHeaderHome?: HeaderMenuItem[];
  hierarchyPage?: HierarchyConfig;
  hierarchyMenu?: HierarchyConfig;
};
export type SupportedLanguage = "en" | "pt" | "es";

export async function loadStandaloneLayoutsAndThemes(): Promise<{
  layoutsConfig: LayoutsConfig;
  themes: Record<string, ThemeTemplate>;
}> {
  try {
    let layoutsConfig: LayoutsConfig | null = null;
    let templatesBaseUrl: string | undefined;
    for (const officialConfigUrl of OFFICIAL_LAYOUTS_CONFIG_URLS) {
      layoutsConfig = await fetchUrlJson<LayoutsConfig>(toRawGithubUrl(officialConfigUrl));
      if (layoutsConfig?.layouts?.length) {
        templatesBaseUrl = ensureTrailingSlash(`${templatesBaseFromConfigUrl(officialConfigUrl)}templates/`);
        break;
      }
      layoutsConfig = null;
    }
    if (!layoutsConfig || !templatesBaseUrl) {
      return buildFallbackLayoutsAndThemes();
    }
    const layoutsToLoad = layoutsConfig.layouts;
    const themes: Record<string, ThemeTemplate> = {};
    const results = await Promise.allSettled(
      layoutsToLoad.map(async (layout: LayoutItem) => {
        const templateUrl = buildRemoteTemplateUrl(layout.file, templatesBaseUrl);
        const template = await fetchUrlJson<ThemeTemplate>(templateUrl);
        return { layout, template };
      }),
    );
    for (const result of results) {
      if (result.status === "fulfilled" && result.value.template) {
        themes[result.value.layout.id] = result.value.template;
      }
    }
    if (Object.keys(themes).length === 0) {
      return buildFallbackLayoutsAndThemes();
    }
    return {
      layoutsConfig: { layouts: layoutsToLoad },
      themes,
    };
  } catch {
    return buildFallbackLayoutsAndThemes();
  }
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

const OFFICIAL_REPO = { owner: "Vidigal-code", repo: "git-page-docs" } as const;

/** Reads a repo's config.json and folds its language bundles in (null when the repo has none). */
async function fetchLocalizedRepoConfig(owner: string, repo: string): Promise<GitPageDocsConfig | null> {
  const rawConfig = await fetchRepoJson<GitPageDocsConfig>(owner, repo, DEFAULT_CONFIG_PATH);
  if (!rawConfig) {
    return null;
  }
  return localizeConfig(rawConfig, {
    readJson: (relativePath) => fetchRepoJson(owner, repo, relativePath),
    readText: (relativePath) => fetchRepoText(owner, repo, relativePath),
  });
}

export async function fetchOfficialSiteConfig(): Promise<OfficialSiteConfig | null> {
  const config = await fetchLocalizedRepoConfig(OFFICIAL_REPO.owner, OFFICIAL_REPO.repo);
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
  const { routesMd, routesSourceViewer, routesHtml, routesVideo, routesAudio, routesPdf, routesMmd, routesCode, routesDownloads, routesHome } = sections;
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
  if (downloadsPath) return getLanguagesFromRecord(downloadsPath);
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

/** Expands a stored version configuration, or reports that it is in an outdated format. */
function toVersionConfigResult(versionPath: string, stored: VersionConfig): VersionConfigResult {
  const configError = findConfigError(versionPath, stored);
  return configError ? { config: null, configError } : { config: expandVersionConfig(stored) };
}

async function loadVersionConfig(owner: string, repo: string, versionEntry: VersionEntry): Promise<VersionConfigResult> {
  const versionPath = versionEntry.path;
  if (!versionPath) {
    return { config: null };
  }

  if (/^https?:\/\//i.test(versionPath)) {
    const fetched = await fetchUrlJson<VersionConfig>(versionPath);
    return fetched ? toVersionConfigResult(versionPath, fetched) : { config: null };
  }

  const normalizedPathCandidates = Array.from(
    new Set([versionPath, versionPath.replace(/^gitpagedocs\//, ""), versionPath.startsWith("docs/") ? `gitpagedocs/${versionPath}` : versionPath]),
  );
  for (const pathCandidate of normalizedPathCandidates) {
    const candidateConfig = await fetchRepoJson<VersionConfig>(owner, repo, pathCandidate);
    if (candidateConfig) {
      return toVersionConfigResult(versionPath, candidateConfig);
    }
  }

  return { config: null };
}

function deriveRemoteTemplatesBaseUrl(
  layoutsConfigPath: string | undefined,
  templatesPathOverride: string | undefined,
  owner: string,
  repo: string,
  repoLayoutsDir: string,
): string {
  if (templatesPathOverride) {
    return ensureTrailingSlash(toRawGithubUrl(templatesPathOverride));
  }
  if (layoutsConfigPath) {
    return templatesBaseFromConfigUrl(layoutsConfigPath);
  }
  return ensureTrailingSlash(`https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${repoLayoutsDir}`);
}

async function fetchRepoLayoutsConfig(
  owner: string,
  repo: string,
): Promise<{ config: LayoutsConfig; dir: string } | null> {
  for (const { dir, path: configPath } of LAYOUTS_CONFIG_CANDIDATES) {
    const config = await fetchRepoJson<LayoutsConfig>(owner, repo, configPath);
    if (config?.layouts?.length) {
      return { config, dir };
    }
  }
  return null;
}

type LayoutsAndThemes = {
  layoutsConfig: LayoutsConfig;
  themes: Record<string, ThemeTemplate>;
};

type LayoutsSourcePreferences = {
  useOfficialLayouts: boolean;
  preferredLayoutsConfigPath: string | undefined;
  preferredTemplatesPath: string | undefined;
};

type ResolvedLayoutsConfig = {
  layoutsConfig: LayoutsConfig;
  /** The URL that delivered the index, when it did not come from a repository folder. */
  resolvedConfigUrl: string | undefined;
  /** True only when the configured index URL itself delivered the index. */
  configuredUrlDelivered: boolean;
  /** The repository folder that delivered the index, when it came from the repository. */
  repoLayoutsDir: string | undefined;
};

/** Official mode prefers the official index/templates (plain paths as fallbacks); otherwise only the plain paths apply. */
function resolveLayoutsSourcePreferences(config: GitPageDocsConfig): LayoutsSourcePreferences {
  const { site } = config;
  if (site.layoutsConfigPathOfficial === true) {
    return {
      useOfficialLayouts: true,
      preferredLayoutsConfigPath: site.layoutsConfigPathOfficialUrl || site.layoutsConfigPath || OFFICIAL_LAYOUTS_CONFIG_URL,
      preferredTemplatesPath: site.layoutsConfigPathTemplatesOfficial || site.layoutsConfigPathTemplates || OFFICIAL_LAYOUTS_TEMPLATES_URL,
    };
  }
  return {
    useOfficialLayouts: false,
    preferredLayoutsConfigPath: site.layoutsConfigPath,
    preferredTemplatesPath: site.layoutsConfigPathTemplates,
  };
}

async function fetchConfiguredLayoutsConfig(configUrl: string | undefined): Promise<LayoutsConfig | null> {
  if (!configUrl) {
    return null;
  }
  const layoutsConfig = await fetchUrlJson<LayoutsConfig>(configUrl);
  return layoutsConfig?.layouts?.length ? layoutsConfig : null;
}

async function fetchOfficialLayoutsConfig(): Promise<{ config: LayoutsConfig; url: string } | null> {
  for (const url of OFFICIAL_LAYOUTS_CONFIG_URLS) {
    const config = await fetchUrlJson<LayoutsConfig>(url);
    if (config?.layouts?.length) {
      return { config, url };
    }
  }
  return null;
}

/** Configured index URL first, then the repository's own layouts folders, then (official mode only) the official candidates. */
async function resolveLayoutsConfig(preferences: LayoutsSourcePreferences, owner: string, repo: string): Promise<ResolvedLayoutsConfig> {
  const configured = await fetchConfiguredLayoutsConfig(preferences.preferredLayoutsConfigPath);
  if (configured) {
    return {
      layoutsConfig: configured,
      resolvedConfigUrl: preferences.preferredLayoutsConfigPath,
      configuredUrlDelivered: true,
      repoLayoutsDir: undefined,
    };
  }
  const repoLayouts = await fetchRepoLayoutsConfig(owner, repo);
  if (repoLayouts) {
    return { layoutsConfig: repoLayouts.config, resolvedConfigUrl: undefined, configuredUrlDelivered: false, repoLayoutsDir: repoLayouts.dir };
  }
  const official = preferences.useOfficialLayouts ? await fetchOfficialLayoutsConfig() : null;
  if (official) {
    return { layoutsConfig: official.config, resolvedConfigUrl: official.url, configuredUrlDelivered: false, repoLayoutsDir: undefined };
  }
  throw new Error("Could not load layouts configuration.");
}

/** A layout's template from next to the index first, then from each repository layouts folder in turn. */
async function fetchLayoutTemplate(
  layout: LayoutItem,
  remoteTemplatesBaseUrl: string,
  owner: string,
  repo: string,
  repoTemplateDirs: string[],
): Promise<ThemeTemplate | null> {
  const template = await fetchUrlJson<ThemeTemplate>(buildRemoteTemplateUrl(layout.file, remoteTemplatesBaseUrl));
  if (template) {
    return template;
  }
  for (const dir of repoTemplateDirs) {
    const repoTemplate = await fetchRepoJson<ThemeTemplate>(owner, repo, `${dir}${layout.file}`);
    if (repoTemplate) {
      return repoTemplate;
    }
  }
  return null;
}

async function loadThemes(
  layouts: LayoutItem[],
  remoteTemplatesBaseUrl: string,
  owner: string,
  repo: string,
  repoTemplateDirs: string[],
): Promise<Record<string, ThemeTemplate>> {
  const themes: Record<string, ThemeTemplate> = {};
  await Promise.all(
    layouts.map(async (layout) => {
      const template = await fetchLayoutTemplate(layout, remoteTemplatesBaseUrl, owner, repo, repoTemplateDirs);
      if (template) {
        themes[layout.id] = template;
      }
    }),
  );
  return themes;
}

export async function loadLayoutsAndThemes(config: GitPageDocsConfig, owner: string, repo: string): Promise<{
  layoutsConfig: LayoutsConfig;
  themes: Record<string, ThemeTemplate>;
}> {
  const preferences = resolveLayoutsSourcePreferences(config);
  const { layoutsConfig, resolvedConfigUrl, configuredUrlDelivered, repoLayoutsDir } = await resolveLayoutsConfig(preferences, owner, repo);

  // The configured templates override is only trustworthy when the configured
  // index URL itself delivered the config: stale configs (pointing at the
  // retired official location) must not misdirect templates away from the
  // source that actually worked.
  const remoteTemplatesBaseUrl = deriveRemoteTemplatesBaseUrl(
    resolvedConfigUrl,
    configuredUrlDelivered ? preferences.preferredTemplatesPath : undefined,
    owner,
    repo,
    repoLayoutsDir ?? LAYOUTS_DIR_CANDIDATES[0],
  );
  const repoTemplateDirs = repoLayoutsDir
    ? [repoLayoutsDir, ...LAYOUTS_DIR_CANDIDATES.filter((dir) => dir !== repoLayoutsDir)]
    : [...LAYOUTS_DIR_CANDIDATES];
  const themes = await loadThemes(layoutsConfig.layouts, remoteTemplatesBaseUrl, owner, repo, repoTemplateDirs);

  return { layoutsConfig, themes };
}

export async function checkRepositoryHasGitPageDocs(owner: string, repo: string): Promise<boolean> {
  const candidates = [
    `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/gitpagedocs/config.json`,
    `https://raw.githubusercontent.com/${owner}/${repo}/main/gitpagedocs/config.json`,
    `https://raw.githubusercontent.com/${owner}/${repo}/master/gitpagedocs/config.json`,
  ];

  for (const url of candidates) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) {
        continue;
      }
      const body = await response.text();
      JSON.parse(body);
      return true;
    } catch {
      // Ignore candidate errors and try the next one.
    }
  }
  return false;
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
  menusHeaderHome: HeaderMenuItem[];
  hierarchyPage: HierarchyConfig;
  hierarchyMenu: HierarchyConfig;
};

type PageBuildContext = {
  owner: string;
  repo: string;
  availableLanguages: LanguageCode[];
  preferredLanguage: LanguageCode;
  pathToPageMap: Record<string, PathToPageEntry>;
};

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
    menusHeaderHome: pickSection([version.menusHeaderHome], [config.menusHeaderHome]),
    hierarchyPage: overrideWhenSet(version.hierarchyPage, config.hierarchyPage ?? defaultHierarchy),
    hierarchyMenu: overrideWhenSet(version.hierarchyMenu, config.hierarchyMenu ?? defaultHierarchy),
  };
}

/** The selected language when the content offers it, else the site default when offered, else the first available. */
function resolvePreferredLanguage(availableLanguages: LanguageCode[], selectedLanguage: LanguageCode, defaultLanguage: LanguageCode): LanguageCode {
  if (availableLanguages.includes(selectedLanguage)) {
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
      contentByLanguage[langCode] = render(await fetchRepoText(ctx.owner, ctx.repo, relativePath));
    }),
  );
  return contentByLanguage;
}

const MD_MISSING_PATH_HTML = "<p>Missing language file path in config.</p>";
const MD_UNAVAILABLE_HTML = "<p>Unable to load remote markdown file.</p>";

/**
 * Fetches each language's markdown once: the HTML is rendered for display and
 * the original text is kept (readable files only) for the copy / download actions.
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
      const markdown = await fetchRepoText(ctx.owner, ctx.repo, relativePath);
      markdownByLanguage[langCode] = markdown ? markdownToHtml(markdown) : MD_UNAVAILABLE_HTML;
      if (markdown) sourceByLanguage[langCode] = markdown;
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
  const fullscreenEnabled = "fullscreenEnabled" in mdRoute ? mdRoute.fullscreenEnabled : true;
  registerLanguagePaths(ctx, mdRoute.path, pageIndex, "md");
  return { routeId: id, config: mdRoute, markdownByLanguage, sourceByLanguage, fullscreenEnabled };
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
    fullscreenEnabled: htmlRoute.fullscreenEnabled ?? true,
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
  const pathVideoByLanguage = resolveMediaPaths(paths, videoTypeByLanguage, { source: "remote", owner: ctx.owner, repo: ctx.repo });
  ctx.pathToPageMap[`page:${id}`] = { pageIndex, contentType: "video" };
  registerLanguagePaths(ctx, paths, pageIndex, "video");
  registerLanguagePaths(ctx, pathVideoByLanguage, pageIndex, "video");
  return {
    routeId: id,
    config: videoRoute,
    videoTypeByLanguage,
    pathVideoByLanguage,
    fullscreenEnabled: videoRoute.fullscreenEnabled ?? true,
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
  const pathAudioByLanguage = resolveMediaPaths(paths, audioTypeByLanguage, { source: "remote", owner: ctx.owner, repo: ctx.repo });
  ctx.pathToPageMap[`page:${id}`] = { pageIndex, contentType: "audio" };
  registerLanguagePaths(ctx, paths, pageIndex, "audio");
  registerLanguagePaths(ctx, pathAudioByLanguage, pageIndex, "audio");
  return {
    routeId: id,
    config: audioRoute,
    audioTypeByLanguage,
    pathAudioByLanguage,
    fullscreenEnabled: audioRoute.fullscreenEnabled ?? true,
  };
}

function resolvePdfSection(ctx: PageBuildContext, route: ContentTypeRouteConfig | undefined, pageIndex: number): LoadedPage["pdf"] {
  if (!isPdfRoute(route)) return undefined;
  const pathPdfByLanguage: Record<LanguageCode, string> = {};
  for (const language of ctx.availableLanguages) {
    const raw = route.pdf.pathPdf[language];
    const url = resolveDocumentUrl(raw, { source: "remote", owner: ctx.owner, repo: ctx.repo });
    pathPdfByLanguage[language] = url;
    if (url) {
      ctx.pathToPageMap[raw] = { pageIndex, contentType: "pdf" };
      ctx.pathToPageMap[url] = { pageIndex, contentType: "pdf" };
    }
  }
  ctx.pathToPageMap[`page:${route.id}`] = { pageIndex, contentType: "pdf" };
  return { routeId: route.id, config: route, pathPdfByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? false };
}

interface FileSection<T> {
  contentType: "mmd" | "code" | "downloads" | "home";
  load: (path: string, readText: (path: string) => Promise<string | null>) => Promise<T>;
}

/** The section of a one-file-per-language route: its document in every language, and its paths registered. */
async function loadFileSection<T>(ctx: PageBuildContext, route: MmdContentRoute, pageIndex: number, section: FileSection<T>) {
  const readText = (path: string) => fetchRepoText(ctx.owner, ctx.repo, path);
  const documents = await Promise.all(ctx.availableLanguages.map(async (language) => {
    const languagePath = route.path[language] ?? route.path.en ?? Object.values(route.path)[0];
    return [language, await section.load(languagePath, readText)] as const;
  }));
  ctx.pathToPageMap[`page:${route.id}`] = { pageIndex, contentType: section.contentType };
  registerLanguagePaths(ctx, route.path, pageIndex, section.contentType);
  return { routeId: route.id, config: route, documentByLanguage: Object.fromEntries(documents), fullscreenEnabled: route.fullscreenEnabled ?? true };
}

async function loadMmdSection(ctx: PageBuildContext, route: ContentTypeRouteConfig | undefined, pageIndex: number): Promise<LoadedPage["mmd"]> {
  return isMmdRoute(route) ? loadFileSection(ctx, route, pageIndex, { contentType: "mmd", load: loadMermaidDocument }) : undefined;
}

async function loadCodeSection(ctx: PageBuildContext, route: ContentTypeRouteConfig | undefined, pageIndex: number): Promise<LoadedPage["code"]> {
  return isCodeRoute(route) ? loadFileSection(ctx, route, pageIndex, { contentType: "code", load: loadCodeDocument }) : undefined;
}

async function loadDownloadsSection(ctx: PageBuildContext, route: ContentTypeRouteConfig | undefined, pageIndex: number): Promise<LoadedPage["downloads"]> {
  if (!isDownloadsRoute(route)) return undefined;
  const resolveUrl = (file: string) => resolveDocumentUrl(file, { source: "remote", owner: ctx.owner, repo: ctx.repo });
  return loadFileSection(ctx, route, pageIndex, { contentType: "downloads", load: (path, readText) => loadDownloadsDocument(path, readText, resolveUrl) });
}

async function loadHomeSection(ctx: PageBuildContext, route: ContentTypeRouteConfig | undefined, pageIndex: number): Promise<LoadedPage["home"]> {
  if (!isHomeRoute(route)) return undefined;
  const resolveUrl = (file: string) => resolveDocumentUrl(file, { source: "remote", owner: ctx.owner, repo: ctx.repo });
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
  return page;
}

/** Pages are built one after another so their remote reads keep the route-id order. */
async function buildPages(ctx: PageBuildContext, sections: ContentSections): Promise<LoadedPage[]> {
  const sortedIds = collectSortedRouteIds(sections);
  const pages: LoadedPage[] = [];
  for (let pageIndex = 0; pageIndex < sortedIds.length; pageIndex++) {
    pages.push(await buildPage(ctx, sections, { id: sortedIds[pageIndex], pageIndex }));
  }
  return pages;
}

/** The repository's layouts, degrading to the built-in fallback when none can be loaded. */
async function loadLayoutsOrFallback(config: GitPageDocsConfig, owner: string, repo: string): Promise<LayoutsAndThemes> {
  try {
    return await loadLayoutsAndThemes(config, owner, repo);
  } catch {
    return buildFallbackLayoutsAndThemes();
  }
}

export async function loadRemoteDocsData(
  owner: string,
  repo: string,
  selectedVersionId?: string,
  selectedLanguage: SupportedLanguage = "en",
): Promise<LoadedDocsData | null> {
  const localizedConfig = await fetchLocalizedRepoConfig(owner, repo);
  if (!localizedConfig) {
    return null;
  }
  // Backfill the `site` section so OLD config.json files inherit the current
  // config.json defaults (header control icons, en/pt/es langmenu, language).
  const rootConfigError = findConfigError(DEFAULT_CONFIG_PATH, localizedConfig);
  const config = withConfigDefaults(localizedConfig);

  const versions = dedupeVersionEntriesById(config.versionControl?.versions ?? []);
  const activeVersion = resolveActiveVersion(versions, selectedVersionId, config.site.docsVersion);
  const activeVersionId = activeVersion?.id;
  const { config: versionConfig, configError: versionConfigError }: VersionConfigResult =
    activeVersion && !rootConfigError ? await loadVersionConfig(owner, repo, activeVersion) : { config: null };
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
  const sourcePages = await buildPages({ owner, repo, availableLanguages, preferredLanguage, pathToPageMap: sourcePaths }, sections);
  const { pages, pathToPageMap } = composePages({ pages: sourcePages, pathToPageMap: sourcePaths, definitions: sections.pageCompositions });
  const docs = pages
    .filter((page) => page.md)
    .map((page) => ({
      routeId: page.id,
      markdownByLanguage: page.md!.markdownByLanguage,
    }));
  const { layoutsConfig, themes } = await loadLayoutsOrFallback(effectiveConfig, owner, repo);

  return {
    config: effectiveConfig,
    docs,
    pages,
    pathToPageMap,
    showRepositorySearchHome: false,
    availableVersions: versions,
    activeVersionId,
    activeVersion,
    activeRepository: {
      owner,
      repo,
      requested: true,
      hasGitPageDocs: true,
      source: "remote",
    },
    availableLanguages,
    layoutsConfig,
    themes,
    configError: rootConfigError ?? versionConfigError,
  };
}
