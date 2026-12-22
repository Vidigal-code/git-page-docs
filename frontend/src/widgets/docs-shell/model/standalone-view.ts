import { resolvePageHierarchy, type ContentType, type GitPageDocsConfig, type LoadedDocsData, type LoadedPage } from "@/entities/docs";
import { stripFullscreenParams } from "./use-docs-shell-fullscreen.helpers";
import { isAddressedPagePending } from "./use-docs-shell-url-params.helpers";
import { withQuery } from "./with-query";

/** Query parameter of the content-only view: `?menu=en&id=12&only=html` shows that content and nothing around it. */
export const STANDALONE_PARAM = "only";
const LANGUAGE_PARAM = "menu";
const PAGE_PARAM = "id";
/** What names the page an address shows: its id, or the name of its file in either spelling. */
const PAGE_PARAMS = [PAGE_PARAM, "name", "nome"] as const;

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

/** True when the page has something of `type` to show, as one of its blocks or as its own content. */
function hasContent(page: LoadedPage, config: GitPageDocsConfig, type: StandaloneType): boolean {
  if (page.blocks) return page.blocks.some((block) => block.type === type);
  return resolvePageHierarchy(page, config, type).length > 0;
}

/**
 * The content an address asks to show on its own, when the page shown has it. A page that has none of that
 * content opens in the documentation as usual, where the reader sees what the page does have.
 */
export function standaloneTypeOf(requested: string | null, page: LoadedPage | undefined, config: GitPageDocsConfig): StandaloneType | null {
  const type = parseStandaloneType(requested);
  return type && page && hasContent(page, config, type) ? type : null;
}

/** What an address asks to show on its own, with the page it is taken from. */
export interface StandaloneRequest {
  /** The content shown on its own; nothing when the page opens in the documentation. */
  type: StandaloneType | null;
  /** The page the content is taken from; nothing until the page the address names is the one shown. */
  page: LoadedPage | undefined;
}

/**
 * The content an address asks to show on its own. The page an address names is
 * opened after the first drawing: until then the content is known by its name
 * alone, and nothing of the page shown before is drawn in its place.
 */
export function standaloneRequest(
  data: LoadedDocsData,
  params: URLSearchParams,
  shown: { pageIndex: number; page: LoadedPage | undefined; canOpen?: (pathClick: string) => boolean },
): StandaloneRequest {
  const requested = parseStandaloneType(params.get(STANDALONE_PARAM));
  if (requested !== null && isAddressedPagePending(data, params, shown)) return { type: requested, page: undefined };
  return { type: standaloneTypeOf(requested, shown.page, data.config), page: shown.page };
}

/**
 * The query of the address once the reader goes to the page `next` names. A content opened on its own
 * belongs to the page it was opened from: another page opens in the documentation, with everything around it.
 */
export function queryAfterPageChange(current: URLSearchParams, next: URLSearchParams): URLSearchParams {
  const params = new URLSearchParams(next);
  if (PAGE_PARAMS.some((name) => current.get(name) !== next.get(name))) params.delete(STANDALONE_PARAM);
  return params;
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
