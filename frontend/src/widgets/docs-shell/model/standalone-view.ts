import { resolvePageHierarchy, type ContentType, type GitPageDocsConfig, type LoadedDocsData, type LoadedPage } from "@/entities/docs";
import { MENU_URL_PARAM, PAGE_URL_PARAM } from "@/shared/config/constants";
import { FULLSCREEN_PARAM_KEYS } from "./use-docs-shell-fullscreen.helpers";
import { isAddressedPagePending } from "./use-docs-shell-url-params.helpers";
import { withQuery } from "./with-query";

/** Query parameter of the content-only view: `?menu=en&id=12&only=html` shows that content and nothing around it. */
export const STANDALONE_PARAM = "only";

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
 * What an address says besides the content it opens on its own or over the whole screen. That one belongs
 * to its page: another page opens in the documentation, with everything around it.
 */
export function withoutContent(params: URLSearchParams): URLSearchParams {
  const rest = new URLSearchParams(params);
  for (const name of [STANDALONE_PARAM, ...FULLSCREEN_PARAM_KEYS]) rest.delete(name);
  return rest;
}

interface StandaloneTarget {
  type: StandaloneType;
  pageId: number;
  language: string;
}

type PageTarget = Omit<StandaloneTarget, "type">;

function pageQuery(currentParams: URLSearchParams, { language, pageId }: PageTarget): URLSearchParams {
  const params = withoutContent(currentParams);
  params.set(MENU_URL_PARAM, language);
  params.set(PAGE_URL_PARAM, String(pageId));
  return params;
}

/** The address of a page of the documentation, in a language. It keeps the query of the current address and drops what belongs to one content. */
export function buildPageHref(path: string, currentParams: URLSearchParams, target: PageTarget): string {
  return withQuery(path, pageQuery(currentParams, target));
}

/**
 * The address that opens one content of a page on its own. It keeps the query
 * of the current address (version, access parameters) and names the page and
 * the language explicitly, so the link works for whoever receives it.
 */
export function buildStandaloneHref(path: string, currentParams: URLSearchParams, target: StandaloneTarget): string {
  const params = pageQuery(currentParams, target);
  params.set(STANDALONE_PARAM, target.type);
  return withQuery(path, params);
}

/** The address of a link of a text, with what the one being read says besides its page: the version, the access of its reader and the look they chose. */
export function completeAddress(link: Pick<HTMLAnchorElement, "search" | "hash">, currentParams: URLSearchParams): string {
  const params = withoutContent(currentParams);
  for (const [name, value] of new URLSearchParams(link.search)) params.set(name, value);
  return `${withQuery("", params)}${link.hash}`;
}
