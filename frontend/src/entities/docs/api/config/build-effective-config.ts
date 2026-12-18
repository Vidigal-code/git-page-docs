import type {
  GitPageDocsConfig,
} from "@/entities/docs/model/types";
import { hasPath } from "../utils/route-utils";
import type { MergedRoutesConfig } from "./merge-version-config";

export interface EffectiveConfigResult {
  effectiveConfig: GitPageDocsConfig;
  sortedIds: number[];
}

export function buildEffectiveConfig(
  baseConfig: GitPageDocsConfig,
  merged: MergedRoutesConfig,
): EffectiveConfigResult {
  const { auth, routesMd, routesSourceViewer, routesHtml, routesVideo, routesAudio, menusHeaderMd, hierarchyPage, hierarchyMenu } = merged;

  const routes = routesMd.filter((r) => hasPath(r)).map((r) => ({ id: r.id, path: r.path! }));
  const menusHeader = menusHeaderMd;

  const effectiveConfig: GitPageDocsConfig = {
    ...baseConfig,
    auth,
    pages: merged.pageCompositions,
    routes,
    menusHeader: menusHeader,
    routesMd: routesMd,
    routesSourceViewer: routesSourceViewer,
    routesHtml: routesHtml,
    routesVideo: routesVideo,
    routesAudio: routesAudio,
    routesPdf: merged.routesPdf,
    routesMmd: merged.routesMmd,
    routesCode: merged.routesCode,
    routesDownloads: merged.routesDownloads,
    routesLinks: merged.routesLinks,
    routesHome: merged.routesHome,
    menusHeaderMd: merged.menusHeaderMd,
    menusHeaderSourceViewer: merged.menusHeaderSourceViewer,
    menusHeaderHtml: merged.menusHeaderHtml,
    menusHeaderVideo: merged.menusHeaderVideo,
    menusHeaderAudio: merged.menusHeaderAudio,
    menusHeaderPdf: merged.menusHeaderPdf,
    menusHeaderMmd: merged.menusHeaderMmd,
    menusHeaderCode: merged.menusHeaderCode,
    menusHeaderDownloads: merged.menusHeaderDownloads,
    menusHeaderLinks: merged.menusHeaderLinks,
    menusHeaderHome: merged.menusHeaderHome,
    hierarchyPage,
    hierarchyMenu,
  };

  const allIds = new Set<number>();
  routesMd.forEach((r) => allIds.add(r.id));
  routesSourceViewer.forEach((r) => allIds.add(r.id));
  routesHtml.forEach((r) => allIds.add(r.id));
  routesVideo.forEach((r) => allIds.add(r.id));
  routesAudio.forEach((r) => allIds.add(r.id));
  merged.routesPdf.forEach((r) => allIds.add(r.id));
  merged.routesMmd.forEach((r) => allIds.add(r.id));
  merged.routesCode.forEach((r) => allIds.add(r.id));
  merged.routesDownloads.forEach((r) => allIds.add(r.id));
  merged.routesLinks.forEach((r) => allIds.add(r.id));
  merged.routesHome.forEach((r) => allIds.add(r.id));
  const sortedIds = Array.from(allIds).sort((a, b) => a - b);

  return { effectiveConfig, sortedIds };
}
