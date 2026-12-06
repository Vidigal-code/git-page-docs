import { describe, expect, it } from "vitest";
import { mergeVersionConfig } from "@/entities/docs/api/config/merge-version-config";
import { buildEffectiveConfig } from "@/entities/docs/api/config/build-effective-config";
import type { VersionRoutesConfig } from "@/entities/docs/api/version/resolve-version";
import { DEFAULT_HIERARCHY } from "@/shared/config/constants";
import type { ContentTypeRouteConfig, HeaderMenuItem, RouteConfig } from "@/entities/docs/model/types";
import { minimalConfig } from "./test-helpers";

const baseRoutes: RouteConfig[] = [{ id: 1, path: { en: "docs/en/a.md" } }];
const baseRoutesMd: ContentTypeRouteConfig[] = [{ id: 2, path: { en: "docs/en/b.md" } }];
const baseMenus: HeaderMenuItem[] = [{ id: 1 }];
const baseMenusMd: HeaderMenuItem[] = [{ id: 2 }];
const versionRoutes: RouteConfig[] = [{ id: 10, path: { en: "v/en/a.md" } }];
const versionRoutesMd: ContentTypeRouteConfig[] = [{ id: 20, path: { en: "v/en/b.md" } }];
const versionMenus: HeaderMenuItem[] = [{ id: 10 }];
const versionMenusMd: HeaderMenuItem[] = [{ id: 20 }];

describe("mergeVersionConfig without a version config", () => {
  it("falls back to empty lists and the default hierarchies for a bare config", () => {
    const merged = mergeVersionConfig(minimalConfig(), undefined);

    expect(merged.auth).toBeUndefined();
    expect(merged.routesMd).toEqual([]);
    expect(merged.routesSourceViewer).toEqual([]);
    expect(merged.routesHtml).toEqual([]);
    expect(merged.routesVideo).toEqual([]);
    expect(merged.routesAudio).toEqual([]);
    expect(merged.menusHeaderMd).toEqual([]);
    expect(merged.menusHeaderSourceViewer).toEqual([]);
    expect(merged.menusHeaderHtml).toEqual([]);
    expect(merged.menusHeaderVideo).toEqual([]);
    expect(merged.menusHeaderAudio).toEqual([]);
    expect(merged.hierarchyPage).toEqual(DEFAULT_HIERARCHY);
    expect(merged.hierarchyMenu).toEqual(DEFAULT_HIERARCHY);
  });

  it("prefers routesMd / menusHeaderMd over the legacy routes / menusHeader keys", () => {
    const merged = mergeVersionConfig(
      minimalConfig({ routes: baseRoutes, routesMd: baseRoutesMd, menusHeader: baseMenus, menusHeaderMd: baseMenusMd }),
      undefined,
    );
    expect(merged.routesMd).toBe(baseRoutesMd);
    expect(merged.menusHeaderMd).toBe(baseMenusMd);
  });

  it("uses the legacy routes / menusHeader keys when the md-specific ones are absent", () => {
    const merged = mergeVersionConfig(minimalConfig({ routes: baseRoutes, menusHeader: baseMenus }), undefined);
    expect(merged.routesMd).toBe(baseRoutes);
    expect(merged.menusHeaderMd).toBe(baseMenus);
  });

  it("carries every base list, auth and hierarchy through untouched", () => {
    const auth = { accessKeys: { admin: "secret" } };
    const hierarchyPage = { md: 1, html: 0, video: 2 };
    const hierarchyMenu = { md: 2, html: 1, video: 0 };
    const sv = [{ id: 3, sourceViewer: true }];
    const html = [{ id: 4, url: { en: "https://example.com" } }];
    const video = [{ id: 5 }];
    const audio = [{ id: 6 }];
    const merged = mergeVersionConfig(
      minimalConfig({
        auth,
        routesSourceViewer: sv,
        routesHtml: html,
        routesVideo: video,
        routesAudio: audio,
        menusHeaderSourceViewer: [{ id: 3 }],
        menusHeaderHtml: [{ id: 4 }],
        menusHeaderVideo: [{ id: 5 }],
        menusHeaderAudio: [{ id: 6 }],
        hierarchyPage,
        hierarchyMenu,
      }),
      undefined,
    );
    expect(merged.auth).toBe(auth);
    expect(merged.routesSourceViewer).toBe(sv);
    expect(merged.routesHtml).toBe(html);
    expect(merged.routesVideo).toBe(video);
    expect(merged.routesAudio).toBe(audio);
    expect(merged.menusHeaderSourceViewer).toEqual([{ id: 3 }]);
    expect(merged.menusHeaderHtml).toEqual([{ id: 4 }]);
    expect(merged.menusHeaderVideo).toEqual([{ id: 5 }]);
    expect(merged.menusHeaderAudio).toEqual([{ id: 6 }]);
    expect(merged.hierarchyPage).toBe(hierarchyPage);
    expect(merged.hierarchyMenu).toBe(hierarchyMenu);
  });
});

describe("mergeVersionConfig with a version config", () => {
  const base = minimalConfig({
    auth: { accessKeys: { base: "b" } },
    routes: baseRoutes,
    menusHeader: baseMenus,
    routesSourceViewer: [{ id: 3 }],
    routesHtml: [{ id: 4 }],
    routesVideo: [{ id: 5 }],
    routesAudio: [{ id: 6 }],
    menusHeaderSourceViewer: [{ id: 3 }],
    menusHeaderHtml: [{ id: 4 }],
    menusHeaderVideo: [{ id: 5 }],
    menusHeaderAudio: [{ id: 6 }],
    hierarchyPage: { md: 1, html: 0, video: 2 },
    hierarchyMenu: { md: 2, html: 1, video: 0 },
  });

  it("an empty version config changes nothing", () => {
    expect(mergeVersionConfig(base, {})).toEqual(mergeVersionConfig(base, undefined));
  });

  it("empty version lists never override the base lists", () => {
    const version: VersionRoutesConfig = {
      routes: [],
      routesMd: [],
      menusHeader: [],
      menusHeaderMd: [],
      routesSourceViewer: [],
      routesHtml: [],
      routesVideo: [],
      routesAudio: [],
      menusHeaderSourceViewer: [],
      menusHeaderHtml: [],
      menusHeaderVideo: [],
      menusHeaderAudio: [],
    };
    expect(mergeVersionConfig(base, version)).toEqual(mergeVersionConfig(base, undefined));
  });

  it("version routesMd wins over version routes, which wins over the base", () => {
    expect(mergeVersionConfig(base, { routes: versionRoutes, routesMd: versionRoutesMd }).routesMd).toBe(versionRoutesMd);
    expect(mergeVersionConfig(base, { routes: versionRoutes, routesMd: [] }).routesMd).toBe(versionRoutes);
    expect(mergeVersionConfig(base, { routes: versionRoutes }).routesMd).toBe(versionRoutes);
  });

  it("version menusHeaderMd wins over version menusHeader, which wins over the base", () => {
    expect(mergeVersionConfig(base, { menusHeader: versionMenus, menusHeaderMd: versionMenusMd }).menusHeaderMd).toBe(versionMenusMd);
    expect(mergeVersionConfig(base, { menusHeader: versionMenus, menusHeaderMd: [] }).menusHeaderMd).toBe(versionMenus);
    expect(mergeVersionConfig(base, { menusHeader: versionMenus }).menusHeaderMd).toBe(versionMenus);
  });

  it("every non-empty version list, auth and hierarchy overrides the base", () => {
    const version: VersionRoutesConfig = {
      auth: { accessKeys: { v: "v" } },
      routesSourceViewer: [{ id: 30 }],
      routesHtml: [{ id: 40 }],
      routesVideo: [{ id: 50 }],
      routesAudio: [{ id: 60 }],
      menusHeaderSourceViewer: [{ id: 30 }],
      menusHeaderHtml: [{ id: 40 }],
      menusHeaderVideo: [{ id: 50 }],
      menusHeaderAudio: [{ id: 60 }],
      hierarchyPage: { md: 0, html: 1, video: 2, audio: 3 },
      hierarchyMenu: { md: 3, html: 2, video: 1, audio: 0 },
    };
    const merged = mergeVersionConfig(base, version);
    expect(merged.auth).toBe(version.auth);
    expect(merged.routesSourceViewer).toBe(version.routesSourceViewer);
    expect(merged.routesHtml).toBe(version.routesHtml);
    expect(merged.routesVideo).toBe(version.routesVideo);
    expect(merged.routesAudio).toBe(version.routesAudio);
    expect(merged.menusHeaderSourceViewer).toBe(version.menusHeaderSourceViewer);
    expect(merged.menusHeaderHtml).toBe(version.menusHeaderHtml);
    expect(merged.menusHeaderVideo).toBe(version.menusHeaderVideo);
    expect(merged.menusHeaderAudio).toBe(version.menusHeaderAudio);
    expect(merged.hierarchyPage).toBe(version.hierarchyPage);
    expect(merged.hierarchyMenu).toBe(version.hierarchyMenu);
    // Lists the version did not touch stay on the base values.
    expect(merged.routesMd).toBe(baseRoutes);
    expect(merged.menusHeaderMd).toBe(baseMenus);
  });
});

describe("buildEffectiveConfig", () => {
  it("derives routes from md routes that have a path and unions all ids in ascending order", () => {
    const base = minimalConfig({}, { name: "Site" });
    const merged = mergeVersionConfig(
      minimalConfig({
        auth: { accessKeys: { k: "v" } },
        routesMd: [
          { id: 7, path: { en: "docs/en/seven.md" } },
          { id: 3, sourceViewer: true } as ContentTypeRouteConfig,
        ],
        routesSourceViewer: [{ id: 3, sourceViewer: true }],
        routesHtml: [{ id: 9, url: { en: "https://e.com" } }],
        routesVideo: [{ id: 1 }],
        routesAudio: [{ id: 7 }],
        menusHeaderMd: [{ id: 7 }],
        menusHeaderHtml: [{ id: 9 }],
      }),
      undefined,
    );

    const { effectiveConfig, sortedIds } = buildEffectiveConfig(base, merged);

    expect(sortedIds).toEqual([1, 3, 7, 9]);
    expect(effectiveConfig.routes).toEqual([{ id: 7, path: { en: "docs/en/seven.md" } }]);
    expect(effectiveConfig.site.name).toBe("Site");
    expect(effectiveConfig.auth).toEqual({ accessKeys: { k: "v" } });
    expect(effectiveConfig.menusHeader).toEqual([{ id: 7 }]);
    expect(effectiveConfig.menusHeaderMd).toEqual([{ id: 7 }]);
    expect(effectiveConfig.menusHeaderHtml).toEqual([{ id: 9 }]);
    expect(effectiveConfig.menusHeaderSourceViewer).toEqual([]);
    expect(effectiveConfig.menusHeaderVideo).toEqual([]);
    expect(effectiveConfig.menusHeaderAudio).toEqual([]);
    expect(effectiveConfig.routesMd).toBe(merged.routesMd);
    expect(effectiveConfig.routesSourceViewer).toBe(merged.routesSourceViewer);
    expect(effectiveConfig.routesHtml).toBe(merged.routesHtml);
    expect(effectiveConfig.routesVideo).toBe(merged.routesVideo);
    expect(effectiveConfig.routesAudio).toBe(merged.routesAudio);
    expect(effectiveConfig.hierarchyPage).toEqual(DEFAULT_HIERARCHY);
    expect(effectiveConfig.hierarchyMenu).toEqual(DEFAULT_HIERARCHY);
  });

  it("yields no ids and no routes for an empty merge", () => {
    const { effectiveConfig, sortedIds } = buildEffectiveConfig(minimalConfig(), mergeVersionConfig(minimalConfig(), undefined));
    expect(sortedIds).toEqual([]);
    expect(effectiveConfig.routes).toEqual([]);
  });
});
