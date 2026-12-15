import { useCallback } from "react";
import { getPathClickByRouteId, type LanguageCode, type LoadedDocsData } from "@/entities/docs";
import type { OnMenuClickOptions } from "./use-docs-shell-navigation-state";
import { resolvePageTarget } from "./use-docs-shell-url-params.helpers";
import type { OpenRoute } from "./use-home-links";

type MenuClick = (pathClick: string, ancestorKeys: string[], options?: OnMenuClickOptions) => void;

/**
 * Shows a page of the documentation in place, by the id of its route, the way the
 * previous and next buttons do. It answers false for an id no page has, so whoever
 * asked can fall back to the address of the page.
 */
export function useOpenRoute(data: LoadedDocsData, language: LanguageCode, onMenuClick: MenuClick): OpenRoute {
  return useCallback(
    (routeId) => {
      const pathClick = getPathClickByRouteId(data, routeId, language);
      const target = pathClick ? resolvePageTarget(data, language, pathClick) : null;
      if (!pathClick || !target) return false;
      onMenuClick(pathClick, target.ancestorKeys, { origin: "linear" });
      return true;
    },
    [data, language, onMenuClick],
  );
}
