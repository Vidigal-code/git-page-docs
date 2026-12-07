import type { ContentTypeRouteConfig, LanguageCode } from "../../model/types";

export type MmdContentRoute = ContentTypeRouteConfig & { path: Record<LanguageCode, string> };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A diagram route needs an integer id and one file path per language. */
export function isMmdRoute(value: unknown): value is MmdContentRoute {
  if (!isRecord(value) || !Number.isSafeInteger(value.id) || !isRecord(value.path)) return false;
  const paths = Object.values(value.path);
  return paths.length > 0 && paths.every((path) => typeof path === "string" && path.trim().length > 0);
}

export function getMmdRoutes(value: unknown): MmdContentRoute[] {
  return Array.isArray(value) ? value.filter(isMmdRoute) : [];
}
