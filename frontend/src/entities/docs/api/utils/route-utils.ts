import { filterEnabledLanguages, getSiteLanguageToggles } from "@gitpagedocs/tools/i18n";
import type {
  AudioRouteConfig,
  ContentTypeRouteConfig,
  GitPageDocsConfig,
  LanguageCode,
  RouteConfig,
} from "@/entities/docs/model/types";

export function hasPath(route: ContentTypeRouteConfig | RouteConfig): route is ContentTypeRouteConfig & { path: Record<LanguageCode, string> } {
  return "path" in route && typeof (route as ContentTypeRouteConfig).path === "object";
}

export function hasVideo(route: ContentTypeRouteConfig): route is ContentTypeRouteConfig & { video: NonNullable<ContentTypeRouteConfig["video"]> } {
  return Boolean(route.video?.pathVideo && route.video?.videoType);
}

/** routesAudio: narrows to AudioRouteConfig (pathAudio, audioType), not PageRouteAudioConfig (tracks) */
export function hasAudio(route: ContentTypeRouteConfig): route is ContentTypeRouteConfig & { audio: AudioRouteConfig } {
  const a = route.audio;
  return Boolean(a && "pathAudio" in a && "audioType" in a && a.pathAudio && a.audioType);
}

export function getLanguagesFromPathRecord(pathRecord: Record<string, string> | undefined): LanguageCode[] {
  if (!pathRecord || typeof pathRecord !== "object") return [];
  return Object.keys(pathRecord);
}

/**
 * Hides the languages `config.json` switches off in `site.languages`, keeping
 * the content order. The default language survives when every one is off, so
 * a site can never render without a language.
 */
export function applyLanguageToggles(config: GitPageDocsConfig, languages: LanguageCode[]): LanguageCode[] {
  return filterEnabledLanguages(languages, getSiteLanguageToggles(config), config.site.defaultLanguage);
}

export interface ContentLanguageRoutes {
  routesMd?: (ContentTypeRouteConfig | RouteConfig)[];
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
}

function getContentLanguages(config: GitPageDocsConfig, routes: ContentLanguageRoutes): LanguageCode[] {
  const firstMd = routes.routesMd?.[0];
  const firstSourceViewer = routes.routesSourceViewer?.[0];
  const firstHtml = routes.routesHtml?.[0];
  const firstVideo = routes.routesVideo?.[0];
  const firstAudio = routes.routesAudio?.[0];
  if (firstMd && hasPath(firstMd)) return getLanguagesFromPathRecord(firstMd.path);
  if (firstSourceViewer?.title) return getLanguagesFromPathRecord(firstSourceViewer.title);
  if (firstHtml?.path) return getLanguagesFromPathRecord(firstHtml.path);
  if (firstVideo?.video?.pathVideo) return getLanguagesFromPathRecord(firstVideo.video.pathVideo);
  if (firstAudio && hasAudio(firstAudio)) return getLanguagesFromPathRecord(firstAudio.audio.pathAudio);
  const pdfLanguages = routes.routesPdf?.flatMap((route) => getLanguagesFromPathRecord(route.pdf?.pathPdf)) ?? [];
  if (pdfLanguages.length) return Array.from(new Set(pdfLanguages));
  const mmdPath = routes.routesMmd?.find((route) => route.path)?.path;
  if (mmdPath) return getLanguagesFromPathRecord(mmdPath);
  const codePath = routes.routesCode?.find((route) => route.path)?.path;
  if (codePath) return getLanguagesFromPathRecord(codePath);
  const downloadsPath = routes.routesDownloads?.find((route) => route.path)?.path;
  const linksPath = routes.routesLinks?.find((route) => route.path)?.path;
  if (downloadsPath) return getLanguagesFromPathRecord(downloadsPath);
  if (linksPath) return getLanguagesFromPathRecord(linksPath);
  const homePath = routes.routesHome?.find((route) => route.path)?.path;
  if (homePath) return getLanguagesFromPathRecord(homePath);
  if (config.routes?.[0]?.path) return getLanguagesFromPathRecord(config.routes[0].path);
  return [config.site.defaultLanguage];
}

/** Languages the content ships, minus the ones `site.languages` disables. */
export function getLanguages(
  config: GitPageDocsConfig,
  routes: ContentLanguageRoutes,
): LanguageCode[] {
  return applyLanguageToggles(
    config,
    getContentLanguages(config, routes),
  );
}
