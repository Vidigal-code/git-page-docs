import type {
  ContentTypeRouteConfig,
  GitPageDocsConfig,
  LanguageCode,
  LoadedDocsData,
  RouteAuthorizationConfig,
} from "@/entities/docs";
import type { RouteAuthorizationTarget } from "./types";

function getLocalizedTitle(
  route: { title?: Record<string, string> },
  language: LanguageCode,
): string | undefined {
  return route.title?.[language] ?? route.title?.en;
}

function routeHasPathMatch(route: { path?: Record<string, string> }, pathClick: string): boolean {
  if (!route.path) return false;
  return Object.values(route.path).includes(pathClick);
}

function routeHasUrlMatch(route: { url?: Record<string, string> }, pathClick: string): boolean {
  if (!route.url) return false;
  return Object.values(route.url).some((urlValue) => pathClick === urlValue || pathClick === `url:${urlValue}`);
}

function routeHasVideoMatch(route: { video?: { pathVideo: Record<string, string> } }, pathClick: string): boolean {
  if (!route.video) return false;
  return Object.values(route.video.pathVideo).includes(pathClick);
}

function routeHasAudioMatch(route: ContentTypeRouteConfig, pathClick: string): boolean {
  const audio = route.audio;
  if (!audio || !("pathAudio" in audio) || !audio.pathAudio) return false;
  return Object.values(audio.pathAudio).includes(pathClick);
}

function extractAuthorization(route: unknown): RouteAuthorizationConfig | undefined {
  if (!route || typeof route !== "object") return undefined;
  const candidate = route as { authorization?: RouteAuthorizationConfig };
  return candidate.authorization;
}

function toTarget(
  route: ContentTypeRouteConfig,
  contentType: RouteAuthorizationTarget["contentType"],
  language: LanguageCode,
): RouteAuthorizationTarget {
  return {
    routeId: route.id,
    contentType,
    authorization: extractAuthorization(route),
    title: getLocalizedTitle(route, language),
  };
}

function findById(
  routes: ContentTypeRouteConfig[] | undefined,
  id: number,
  selection: { language: LanguageCode; contentType: RouteAuthorizationTarget["contentType"] },
): RouteAuthorizationTarget | undefined {
  if (!routes?.length) return undefined;
  const route = routes.find((candidate) => candidate.id === id);
  if (!route) return undefined;
  return toTarget(route, selection.contentType, selection.language);
}

function findByPath(
  routes: ContentTypeRouteConfig[] | undefined,
  pathClick: string,
  selection: { language: LanguageCode; contentType: RouteAuthorizationTarget["contentType"] },
): RouteAuthorizationTarget | undefined {
  if (!routes?.length) return undefined;
  const route = routes.find((candidate) => routeHasPathMatch(candidate, pathClick));
  if (!route) return undefined;
  return toTarget(route, selection.contentType, selection.language);
}

function resolvePageRouteTarget(
  config: GitPageDocsConfig,
  pathClick: string,
  language: LanguageCode,
): RouteAuthorizationTarget | undefined {
  const pageMatch = /^page:(\d+)$/.exec(pathClick);
  if (!pageMatch) return undefined;
  const routeId = Number.parseInt(pageMatch[1] ?? "", 10);
  if (Number.isNaN(routeId)) return undefined;
  return (
    findById(config.routesVideo, routeId, { language, contentType: "video" }) ??
    findById(config.routesAudio, routeId, { language, contentType: "audio" }) ??
    findById(config.routesPdf, routeId, { language, contentType: "pdf" }) ??
    findById(config.routesMmd, routeId, { language, contentType: "mmd" }) ??
    findById(config.routesCode, routeId, { language, contentType: "code" }) ??
    findById(config.routesDownloads, routeId, { language, contentType: "downloads" }) ??
    findById(config.routesHome, routeId, { language, contentType: "home" }) ??
    findById(config.routesLinks, routeId, { language, contentType: "links" })
  );
}

export function resolveRouteAuthorizationTarget(
  data: LoadedDocsData,
  pathClick: string,
  language: LanguageCode,
): RouteAuthorizationTarget | undefined {
  const composition = data.pages?.find((page) => page.blocks !== undefined && pathClick === `page:${page.id}`);
  if (composition) return {
    routeId: composition.id,
    contentType: composition.blocks?.[0]?.type ?? "md",
    authorization: composition.authorization,
  };
  const pageTarget = resolvePageRouteTarget(data.config, pathClick, language);
  if (pageTarget) return pageTarget;

  const mdRoutes = (data.config.routesMd ?? []).filter(
    (route): route is ContentTypeRouteConfig => "path" in route,
  );
  const mdTarget = findByPath(mdRoutes, pathClick, { language, contentType: "md" });
  if (mdTarget) return mdTarget;

  const htmlRoutes = data.config.routesHtml ?? [];
  const htmlPathTarget = findByPath(htmlRoutes, pathClick, { language, contentType: "html" });
  if (htmlPathTarget) return htmlPathTarget;
  const htmlUrlRoute = htmlRoutes.find((route) => routeHasUrlMatch(route, pathClick));
  if (htmlUrlRoute) return toTarget(htmlUrlRoute, "html", language);

  const videoRoutes = data.config.routesVideo ?? [];
  const videoPathTarget = findByPath(videoRoutes, pathClick, { language, contentType: "video" });
  if (videoPathTarget) return videoPathTarget;
  const videoUrlRoute = videoRoutes.find((route) => routeHasVideoMatch(route, pathClick));
  if (videoUrlRoute) return toTarget(videoUrlRoute, "video", language);

  const audioRoutes = data.config.routesAudio ?? [];
  const audioPathTarget = findByPath(audioRoutes, pathClick, { language, contentType: "audio" });
  if (audioPathTarget) return audioPathTarget;
  const audioUrlRoute = audioRoutes.find((route) => routeHasAudioMatch(route, pathClick));
  if (audioUrlRoute) return toTarget(audioUrlRoute, "audio", language);

  const pdfRoute = data.config.routesPdf?.find((route) => Object.values(route.pdf?.pathPdf ?? {}).includes(pathClick));
  if (pdfRoute) return toTarget(pdfRoute, "pdf", language);
  const entry = data.pathToPageMap?.[pathClick];
  const loadedPdf = entry?.contentType === "pdf" ? data.pages[entry.pageIndex]?.pdf : undefined;
  if (loadedPdf) return toTarget(loadedPdf.config, "pdf", language);

  return undefined;
}
