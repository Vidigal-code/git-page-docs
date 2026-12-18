import type { ContentType } from "@/entities/docs";
import { stripFullscreenParams } from "./use-docs-shell-fullscreen.helpers";
import { withQuery } from "./with-query";

/** Query parameter of the content-only view: `?menu=en&id=12&only=html` shows that content and nothing around it. */
export const STANDALONE_PARAM = "only";
const LANGUAGE_PARAM = "menu";
const PAGE_PARAM = "id";

/** Content types that can be opened on their own. */
export const STANDALONE_TYPES = ["md", "source-viewer", "html", "video", "audio", "pdf", "mmd", "code", "downloads", "home", "links"] as const satisfies readonly ContentType[];
export type StandaloneType = (typeof STANDALONE_TYPES)[number];

export interface StandaloneLink {
  href: string;
  label: string;
}

export function parseStandaloneType(value: string | null | undefined): StandaloneType | null {
  return (STANDALONE_TYPES as readonly string[]).includes(value ?? "") ? (value as StandaloneType) : null;
}

interface StandaloneTarget {
  type: StandaloneType;
  pageId: number;
  language: string;
}

/**
 * The address that opens one content of a page on its own. It keeps the query
 * of the current address (version, access parameters) and names the page and
 * the language explicitly, so the link works for whoever receives it.
 */
/** The address of a page of the documentation, in a language. It keeps the query of the current address and drops what belongs to one content. */
export function buildPageHref(path: string, currentParams: URLSearchParams, target: Omit<StandaloneTarget, "type">): string {
  const params = new URLSearchParams(currentParams);
  stripFullscreenParams(params, "always");
  params.delete(STANDALONE_PARAM);
  params.set(LANGUAGE_PARAM, target.language);
  params.set(PAGE_PARAM, String(target.pageId));
  return withQuery(path, params);
}

export function buildStandaloneHref(path: string, currentParams: URLSearchParams, target: StandaloneTarget): string {
  const params = new URLSearchParams(currentParams);
  stripFullscreenParams(params, "always");
  params.set(LANGUAGE_PARAM, target.language);
  params.set(PAGE_PARAM, String(target.pageId));
  params.set(STANDALONE_PARAM, target.type);
  return withQuery(path, params);
}
