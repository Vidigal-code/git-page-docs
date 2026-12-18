import type {
  ContentTypeRouteConfig,
  GitPageDocsConfig,
  HierarchyConfig,
  PageCompositionConfig,
  RouteConfig,
} from "@/entities/docs/model/types";
import { DEFAULT_HIERARCHY } from "@/shared/config/constants";
import type { VersionRoutesConfig } from "../version/resolve-version";
import { getPdfRoutes } from "../../lib/pdf/validate-pdf-route";
import { getCodeRoutes } from "../../lib/code/validate-code-route";
import { getDownloadsRoutes } from "../../lib/downloads/validate-downloads-route";
import { getLinksRoutes } from "../../lib/links/validate-links-route";
import { getHomeRoutes } from "../../lib/home/validate-home-route";
import { getMmdRoutes } from "../../lib/mermaid/validate-mmd-route";

export interface MergedRoutesConfig {
  auth: GitPageDocsConfig["auth"];
  pageCompositions: PageCompositionConfig[];
  routesMd: (ContentTypeRouteConfig | RouteConfig)[];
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
  menusHeaderMd: GitPageDocsConfig["menusHeader"];
  menusHeaderSourceViewer: GitPageDocsConfig["menusHeader"];
  menusHeaderHtml: GitPageDocsConfig["menusHeader"];
  menusHeaderVideo: GitPageDocsConfig["menusHeader"];
  menusHeaderAudio: GitPageDocsConfig["menusHeader"];
  menusHeaderPdf: GitPageDocsConfig["menusHeader"];
  menusHeaderMmd: GitPageDocsConfig["menusHeader"];
  menusHeaderCode: GitPageDocsConfig["menusHeader"];
  menusHeaderDownloads: GitPageDocsConfig["menusHeader"];
  menusHeaderLinks: GitPageDocsConfig["menusHeader"];
  menusHeaderHome: GitPageDocsConfig["menusHeader"];
  hierarchyPage: HierarchyConfig;
  hierarchyMenu: HierarchyConfig;
}

/** The root config's lists: a present-but-empty list is kept (only absent keys fall through). */
function readBaseRoutesConfig(baseConfig: GitPageDocsConfig): MergedRoutesConfig {
  const defaultHierarchy = DEFAULT_HIERARCHY as HierarchyConfig;
  return {
    auth: baseConfig.auth,
    pageCompositions: baseConfig.pages ?? [],
    routesMd: baseConfig.routesMd ?? baseConfig.routes ?? [],
    routesSourceViewer: baseConfig.routesSourceViewer ?? [],
    routesHtml: baseConfig.routesHtml ?? [],
    routesVideo: baseConfig.routesVideo ?? [],
    routesAudio: baseConfig.routesAudio ?? [],
    routesPdf: getPdfRoutes(baseConfig.routesPdf),
    routesMmd: getMmdRoutes(baseConfig.routesMmd),
    routesCode: getCodeRoutes(baseConfig.routesCode),
    routesDownloads: getDownloadsRoutes(baseConfig.routesDownloads),
    routesLinks: getLinksRoutes(baseConfig.routesLinks),
    routesHome: getHomeRoutes(baseConfig.routesHome),
    menusHeaderMd: baseConfig.menusHeaderMd ?? baseConfig.menusHeader ?? [],
    menusHeaderSourceViewer: baseConfig.menusHeaderSourceViewer ?? [],
    menusHeaderHtml: baseConfig.menusHeaderHtml ?? [],
    menusHeaderVideo: baseConfig.menusHeaderVideo ?? [],
    menusHeaderAudio: baseConfig.menusHeaderAudio ?? [],
    menusHeaderPdf: baseConfig.menusHeaderPdf ?? [],
    menusHeaderMmd: baseConfig.menusHeaderMmd ?? [],
    menusHeaderCode: baseConfig.menusHeaderCode ?? [],
    menusHeaderDownloads: baseConfig.menusHeaderDownloads ?? [],
    menusHeaderLinks: baseConfig.menusHeaderLinks ?? [],
    menusHeaderHome: baseConfig.menusHeaderHome ?? [],
    hierarchyPage: baseConfig.hierarchyPage ?? defaultHierarchy,
    hierarchyMenu: baseConfig.hierarchyMenu ?? defaultHierarchy,
  };
}

/** First override that has at least one entry wins; an empty or absent override keeps the current list. */
function pickNonEmpty<T>(current: T[], ...overrides: (T[] | undefined)[]): T[] {
  return overrides.find((list) => list?.length) ?? current;
}

/** A version config only replaces what it actually provides. */
function applyVersionOverrides(base: MergedRoutesConfig, versionConfig: VersionRoutesConfig): MergedRoutesConfig {
  return {
    auth: versionConfig.auth ?? base.auth,
    pageCompositions: versionConfig.pages ?? base.pageCompositions,
    routesMd: pickNonEmpty(base.routesMd, versionConfig.routesMd, versionConfig.routes),
    routesSourceViewer: pickNonEmpty(base.routesSourceViewer, versionConfig.routesSourceViewer),
    routesHtml: pickNonEmpty(base.routesHtml, versionConfig.routesHtml),
    routesVideo: pickNonEmpty(base.routesVideo, versionConfig.routesVideo),
    routesAudio: pickNonEmpty(base.routesAudio, versionConfig.routesAudio),
    routesPdf: getPdfRoutes(pickNonEmpty(base.routesPdf, versionConfig.routesPdf)),
    routesMmd: getMmdRoutes(pickNonEmpty(base.routesMmd, versionConfig.routesMmd)),
    routesCode: getCodeRoutes(pickNonEmpty(base.routesCode, versionConfig.routesCode)),
    routesDownloads: getDownloadsRoutes(pickNonEmpty(base.routesDownloads, versionConfig.routesDownloads)),
    routesLinks: getLinksRoutes(pickNonEmpty(base.routesLinks, versionConfig.routesLinks)),
    routesHome: getHomeRoutes(pickNonEmpty(base.routesHome, versionConfig.routesHome)),
    menusHeaderMd: pickNonEmpty(base.menusHeaderMd, versionConfig.menusHeaderMd, versionConfig.menusHeader),
    menusHeaderSourceViewer: pickNonEmpty(base.menusHeaderSourceViewer, versionConfig.menusHeaderSourceViewer),
    menusHeaderHtml: pickNonEmpty(base.menusHeaderHtml, versionConfig.menusHeaderHtml),
    menusHeaderVideo: pickNonEmpty(base.menusHeaderVideo, versionConfig.menusHeaderVideo),
    menusHeaderAudio: pickNonEmpty(base.menusHeaderAudio, versionConfig.menusHeaderAudio),
    menusHeaderPdf: pickNonEmpty(base.menusHeaderPdf, versionConfig.menusHeaderPdf),
    menusHeaderMmd: pickNonEmpty(base.menusHeaderMmd, versionConfig.menusHeaderMmd),
    menusHeaderCode: pickNonEmpty(base.menusHeaderCode, versionConfig.menusHeaderCode),
    menusHeaderDownloads: pickNonEmpty(base.menusHeaderDownloads, versionConfig.menusHeaderDownloads),
    menusHeaderLinks: pickNonEmpty(base.menusHeaderLinks, versionConfig.menusHeaderLinks),
    menusHeaderHome: pickNonEmpty(base.menusHeaderHome, versionConfig.menusHeaderHome),
    hierarchyPage: versionConfig.hierarchyPage ?? base.hierarchyPage,
    hierarchyMenu: versionConfig.hierarchyMenu ?? base.hierarchyMenu,
  };
}

export function mergeVersionConfig(
  baseConfig: GitPageDocsConfig,
  versionConfig: VersionRoutesConfig | undefined,
): MergedRoutesConfig {
  const base = readBaseRoutesConfig(baseConfig);
  return versionConfig ? applyVersionOverrides(base, versionConfig) : base;
}
