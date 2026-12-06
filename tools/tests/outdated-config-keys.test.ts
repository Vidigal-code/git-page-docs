import { describe, expect, it } from "vitest";
import { findOutdatedConfigKeys } from "../src/config-format";

const paths = (config: unknown, limit?: number): string[] => findOutdatedConfigKeys(config, limit).map((entry) => entry.path);

describe("findOutdatedConfigKeys", () => {
  it("accepts a configuration written with the current names", () => {
    const current = {
      site: {
        name: "Docs",
        defaultTheme: "aurora",
        defaultThemeMode: "dark",
        focusMode: { enabled: true, copyEnabled: true },
        icons: { defaults: { reactIcon: true }, navMenuOpen: { tag: "FiMenu" } },
        langmenu: { en: { PdfLegacyLabel: "kept: language bundles are not configuration keys" } },
      },
      versionControl: { versions: [{ id: "1.0.0", path: "docs/config.json", sourceViewerPath: "https://example.com" }] },
      auth: { accessKeys: { "docs-key": "hash" } },
      routesMd: [{ id: 1, routeGuideBrand: true, routeGuideSpecificBrand: ["intro"] }],
      routesVideo: [{ id: 2, video: { videoType: "youtube", pathVideo: { en: "abc" } } }],
      menusHeaderMd: [{ id: 1, en: { title: "Start", pathClick: "page:1" }, submenus: [{ id: 2, en: { title: "More", pathClick: "page:2" } }] }],
      hierarchyPage: { md: 0, sourceViewer: 1 },
    };
    expect(findOutdatedConfigKeys(current)).toEqual([]);
  });

  it("reports renamed root keys with their current names", () => {
    expect(findOutdatedConfigKeys({ VersionControl: { versions: [] }, "routes-md": [], "menus-header-md": [], "menus-header": [] })).toEqual([
      { path: "VersionControl", replacement: "versionControl" },
      { path: "routes-md", replacement: "routesMd" },
      { path: "menus-header-md", replacement: "menusHeaderMd" },
      { path: "menus-header", replacement: "menusHeader" },
    ]);
  });

  it("reports renamed site keys, misspelled ones and the focus mode flag", () => {
    const found = findOutdatedConfigKeys({
      site: { ThemeDefault: "a", SiteHeaderName: "Docs", FocusMode: true, layoutsConfigPathOficial: "x", RouteGuide: true },
    });
    expect(found).toEqual([
      { path: "site.ThemeDefault", replacement: "site.defaultTheme" },
      { path: "site.SiteHeaderName", replacement: "site.headerName" },
      { path: "site.FocusMode", replacement: "site.focusMode.enabled" },
      { path: "site.layoutsConfigPathOficial", replacement: "site.layoutsConfigPathOfficial" },
      { path: "site.RouteGuide", replacement: "site.routeGuide" },
    ]);
  });

  it("reports icon entries and flat icon keys that are not camelCase", () => {
    expect(findOutdatedConfigKeys({ site: { icons: { defaults: {}, NavMenuOpen: { tag: "FiMenu" } }, IconAiChatSendReactIconesTag: "FiSend" } })).toEqual([
      { path: "site.IconAiChatSendReactIconesTag", replacement: "site.icons" },
      { path: "site.icons.NavMenuOpen", replacement: "site.icons.navMenuOpen" },
    ]);
  });

  it("reports version entry, route, menu and hierarchy keys once each, whatever the list is called", () => {
    const outdated = {
      VersionControl: { versions: [{ id: "1", PathConfig: "a", "source-viewer": true }, { id: "2", PathConfig: "b" }] },
      "routes-md": [{ id: 1, RouteguideBrand: true, RouteGuideSpeciFicbrand: [], RouteGuide: false }, { id: 2, RouteguideBrand: false }],
      routesVideo: [{ id: 3, "source-viewer-path": "src", video: { videoType: "youtube" } }],
      "menus-header-md": [{ id: 1, en: { title: "A", "path-click": "x" }, submenus: [{ id: 2, pt: { title: "B", "path-click": "y" } }] }],
      hierarchyMenu: { md: 0, "source-viewer": 1 },
    };
    expect(paths(outdated)).toEqual([
      "VersionControl",
      "VersionControl.versions[].PathConfig",
      "VersionControl.versions[].source-viewer",
      "routes-md",
      "routes-md[].RouteguideBrand",
      "routes-md[].RouteGuideSpeciFicbrand",
      "routes-md[].RouteGuide",
      "routesVideo[].source-viewer-path",
      "menus-header-md",
      "menus-header-md[].*.path-click",
      "hierarchyMenu.source-viewer",
    ]);
    const byPath = new Map(findOutdatedConfigKeys(outdated).map((entry) => [entry.path, entry.replacement]));
    expect(byPath.get("routes-md[].RouteGuideSpeciFicbrand")).toBe("routeGuideSpecificBrand");
    expect(byPath.get("routesVideo[].source-viewer-path")).toBe("sourceViewerPath");
    expect(byPath.get("menus-header-md[].*.path-click")).toBe("pathClick");
    expect(byPath.get("hierarchyMenu.source-viewer")).toBe("sourceViewer");
  });

  it("stops at the limit and ignores values that are not configuration objects", () => {
    expect(paths({ VersionControl: {}, "routes-md": [], "routes-html": [] }, 2)).toHaveLength(2);
    for (const value of [null, undefined, "text", 3, []]) expect(findOutdatedConfigKeys(value)).toEqual([]);
    expect(findOutdatedConfigKeys({ site: "broken", routesMd: "broken", versionControl: { versions: "broken" } })).toEqual([]);
  });
});
