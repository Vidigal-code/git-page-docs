import type { ContentTypeRouteConfig, LanguageCode } from "../../model/types";

/** A route whose content is one file per language. */
export type PathContentRoute = ContentTypeRouteConfig & { path: Record<LanguageCode, string> };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Such a route needs an integer id and one file path per language. */
export function isPathRoute(value: unknown): value is PathContentRoute {
  if (!isRecord(value) || !Number.isSafeInteger(value.id) || !isRecord(value.path)) return false;
  const paths = Object.values(value.path);
  return paths.length > 0 && paths.every((path) => typeof path === "string" && path.trim().length > 0);
}

export function getPathRoutes(value: unknown): PathContentRoute[] {
  return Array.isArray(value) ? value.filter(isPathRoute) : [];
}
