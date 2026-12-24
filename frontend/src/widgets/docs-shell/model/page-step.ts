import { getPathClickByRouteId, getUrlParamsForPathClick, type LanguageCode, type LoadedDocsData } from "@/entities/docs";
import { replaceAddress } from "@/shared/lib/replace-address";
import { resolveMenuSelection } from "./use-docs-shell-url-params.helpers";

/** The page being read, and the language it is read in. */
interface ReadPage {
  pageId: number | undefined;
  language: LanguageCode;
}

/**
 * Leaves the page being read a step back in the browser, for the one a link
 * opens after it. The address a site opens at names no page: it is told the
 * one being read, or going back to it would change nothing.
 */
export function leaveStepBack(data: LoadedDocsData, { pageId, language }: ReadPage): void {
  const address = new URL(window.location.href);
  const pathClick = pageId === undefined ? null : getPathClickByRouteId(data, pageId, language);
  if (pathClick && !resolveMenuSelection(data, address.searchParams)) {
    address.search = getUrlParamsForPathClick(data, pathClick, language, address.searchParams).toString();
    replaceAddress(address);
  }
  window.history.pushState(null, "", address);
}
