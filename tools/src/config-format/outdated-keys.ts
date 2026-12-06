/**
 * Names used by configuration files of earlier releases, with their current
 * names. A configuration that still carries one of them is not rendered: the
 * viewer reports the keys found so the documentation can be regenerated.
 */

/** A key that is no longer read, and the name that replaced it when there is one. */
export interface OutdatedConfigKey {
  readonly path: string;
  readonly replacement?: string;
}

type Renames = Readonly<Record<string, string>>;

const CONTENT_SUFFIXES: Renames = { md: "Md", "source-viewer": "SourceViewer", html: "Html", video: "Video", audio: "Audio", pdf: "Pdf" };

function listRenames(prefix: string, currentPrefix: string): Record<string, string> {
  return Object.fromEntries(Object.entries(CONTENT_SUFFIXES).map(([suffix, current]) => [`${prefix}-${suffix}`, `${currentPrefix}${current}`]));
}

const ROOT_RENAMES: Renames = {
  VersionControl: "versionControl",
  ...listRenames("routes", "routes"),
  ...listRenames("menus-header", "menusHeader"),
  "menus-header": "menusHeader",
};

const SITE_RENAMES: Renames = {
  HideThemeSelector: "hideThemeSelector",
  ThemeDefault: "defaultTheme",
  ThemeModeDefault: "defaultThemeMode",
  ActiveNavigation: "activeNavigation",
  FocusMode: "focusMode.enabled",
  RouteGuide: "routeGuide",
  FooterEnabled: "footerEnabled",
  FooterLinkName: "footerLinkName",
  FooterLinkUrl: "footerLinkUrl",
  FooterDateMode: "footerDateMode",
  FooterDateCustom: "footerDateCustom",
  ProjectLink: "projectLink",
  SiteIconPath: "iconPath",
  SiteHeaderName: "headerName",
  RouteguideBrandPositionDefault: "routeGuideBrandPositionDefault",
  RouteguideBrandContainerTopDefault: "routeGuideBrandContainerTopDefault",
  AiChatAutoLockSeconds: "aiChatAutoLockSeconds",
  AiChatEnabled: "aiChatEnabled",
  TocScrollMaxHeightDesktop: "tocScrollMaxHeightDesktop",
  TocScrollMaxHeightMobile: "tocScrollMaxHeightMobile",
  layoutsConfigPathOficial: "layoutsConfigPathOfficial",
  layoutsConfigPathTemplatesOficial: "layoutsConfigPathTemplatesOfficial",
  layoutsConfigPathOficialUrl: "layoutsConfigPathOfficialUrl",
};

const VERSION_ENTRY_RENAMES: Renames = {
  ProjectLink: "projectLink",
  PathConfig: "path",
  PreviewProject: "previewProject",
  UpdateDate: "updateDate",
  "source-viewer": "sourceViewer",
  "source-viewer-path": "sourceViewerPath",
};

const ROUTE_RENAMES: Renames = {
  RouteGuide: "routeGuide",
  RouteguideBrand: "routeGuideBrand",
  RouteGuideSpeciFicbrand: "routeGuideSpecificBrand",
  RouteGuideTags: "routeGuideTags",
  RouteguideBrandPosition: "routeGuideBrandPosition",
  RouteguideBrandContainerTop: "routeGuideBrandContainerTop",
  "source-viewer": "sourceViewer",
  "source-viewer-path": "sourceViewerPath",
};

const MENU_ITEM_RENAMES: Renames = { "path-click": "pathClick" };
const HIERARCHY_RENAMES: Renames = { "source-viewer": "sourceViewer" };
const HIERARCHY_KEYS = ["hierarchyPage", "hierarchyMenu"] as const;

const ROUTE_LIST_NAME = /^routes(?:$|-|[A-Z])/;
const MENU_LIST_NAME = /^menus(?:-h|H)eader/;
const STARTS_UPPER_CASE = /^[A-Z]/;
const DEFAULT_LIMIT = 20;

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function objectsOf(value: unknown): JsonObject[] {
  return Array.isArray(value) ? value.filter(isObject) : [];
}

function lowerFirst(name: string): string {
  return name.charAt(0).toLowerCase() + name.slice(1);
}

/** Collects findings in first-seen order, one per path. */
class Findings {
  private readonly byPath = new Map<string, OutdatedConfigKey>();

  add(path: string, replacement?: string): void {
    if (!this.byPath.has(path)) this.byPath.set(path, replacement === undefined ? { path } : { path, replacement });
  }

  /** Reports every key of `value` that `renames` lists. */
  addRenamed(value: unknown, renames: Renames, path: string, replacementPath = ""): void {
    if (!isObject(value)) return;
    for (const key of Object.keys(value)) {
      if (Object.hasOwn(renames, key)) this.add(`${path}${key}`, `${replacementPath}${renames[key]}`);
    }
  }

  take(limit: number): OutdatedConfigKey[] {
    return [...this.byPath.values()].slice(0, Math.max(limit, 0));
  }
}

function inspectSite(site: unknown, findings: Findings): void {
  if (!isObject(site)) return;
  for (const key of Object.keys(site)) {
    if (Object.hasOwn(SITE_RENAMES, key)) findings.add(`site.${key}`, `site.${SITE_RENAMES[key]}`);
    else if (STARTS_UPPER_CASE.test(key)) findings.add(`site.${key}`, "site.icons");
  }
  if (!isObject(site.icons)) return;
  for (const name of Object.keys(site.icons)) {
    if (STARTS_UPPER_CASE.test(name)) findings.add(`site.icons.${name}`, `site.icons.${lowerFirst(name)}`);
  }
}

function inspectRoutes(listName: string, routes: unknown, findings: Findings): void {
  for (const route of objectsOf(routes)) {
    findings.addRenamed(route, ROUTE_RENAMES, `${listName}[].`);
  }
}

function inspectMenuItems(listName: string, items: unknown, findings: Findings): void {
  for (const item of objectsOf(items)) {
    for (const localized of Object.values(item)) findings.addRenamed(localized, MENU_ITEM_RENAMES, `${listName}[].*.`);
    inspectMenuItems(listName, item.submenus, findings);
  }
}

/**
 * The keys of a root or version configuration that belong to an earlier
 * format, in the order they appear, at most `limit`. Empty means the
 * configuration can be rendered.
 */
export function findOutdatedConfigKeys(config: unknown, limit: number = DEFAULT_LIMIT): OutdatedConfigKey[] {
  if (!isObject(config)) return [];
  const findings = new Findings();

  inspectSite(config.site, findings);
  for (const [key, value] of Object.entries(config)) {
    if (Object.hasOwn(ROOT_RENAMES, key)) findings.add(key, ROOT_RENAMES[key]);
    if (/^[Vv]ersionControl$/.test(key) && isObject(value)) {
      for (const entry of objectsOf(value.versions)) findings.addRenamed(entry, VERSION_ENTRY_RENAMES, `${key}.versions[].`);
    }
    if (ROUTE_LIST_NAME.test(key)) inspectRoutes(key, value, findings);
    if (MENU_LIST_NAME.test(key)) inspectMenuItems(key, value, findings);
  }
  for (const key of HIERARCHY_KEYS) findings.addRenamed(config[key], HIERARCHY_RENAMES, `${key}.`);

  return findings.take(limit);
}
