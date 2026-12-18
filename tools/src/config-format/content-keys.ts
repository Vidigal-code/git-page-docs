/**
 * Configuration keys derived from a content type. The content type itself
 * (`source-viewer`) is a value used in URLs and page blocks; the keys that
 * carry its routes, menus and ordering are camelCase.
 */

export const CONTENT_TYPE_IDS = ["md", "source-viewer", "html", "video", "audio", "pdf", "mmd", "code", "downloads", "home", "links"] as const;
export type ContentTypeId = (typeof CONTENT_TYPE_IDS)[number];

/** Route list of each content type in a root or version configuration. */
export const ROUTE_LIST_KEY = {
  md: "routesMd",
  "source-viewer": "routesSourceViewer",
  html: "routesHtml",
  video: "routesVideo",
  audio: "routesAudio",
  pdf: "routesPdf",
  mmd: "routesMmd",
  code: "routesCode",
  downloads: "routesDownloads",
  home: "routesHome",
  links: "routesLinks",
} as const satisfies Record<ContentTypeId, string>;

/** Header menu list of each content type. */
export const MENU_LIST_KEY = {
  md: "menusHeaderMd",
  "source-viewer": "menusHeaderSourceViewer",
  html: "menusHeaderHtml",
  video: "menusHeaderVideo",
  audio: "menusHeaderAudio",
  pdf: "menusHeaderPdf",
  mmd: "menusHeaderMmd",
  code: "menusHeaderCode",
  downloads: "menusHeaderDownloads",
  home: "menusHeaderHome",
  links: "menusHeaderLinks",
} as const satisfies Record<ContentTypeId, string>;

/** Key of each content type inside `hierarchyPage` and `hierarchyMenu`. */
export const HIERARCHY_KEY = {
  md: "md",
  "source-viewer": "sourceViewer",
  html: "html",
  video: "video",
  audio: "audio",
  pdf: "pdf",
  mmd: "mmd",
  code: "code",
  downloads: "downloads",
  home: "home",
  links: "links",
} as const satisfies Record<ContentTypeId, string>;

export type RouteListKey = (typeof ROUTE_LIST_KEY)[ContentTypeId];
export type MenuListKey = (typeof MENU_LIST_KEY)[ContentTypeId];
export type HierarchyKey = (typeof HIERARCHY_KEY)[ContentTypeId];

export const ROUTE_LIST_KEYS: readonly RouteListKey[] = CONTENT_TYPE_IDS.map((type) => ROUTE_LIST_KEY[type]);
export const MENU_LIST_KEYS: readonly MenuListKey[] = CONTENT_TYPE_IDS.map((type) => MENU_LIST_KEY[type]);
