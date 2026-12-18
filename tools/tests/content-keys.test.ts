import { describe, expect, it } from "vitest";
import { CONTENT_TYPE_IDS, HIERARCHY_KEY, MENU_LIST_KEY, MENU_LIST_KEYS, ROUTE_LIST_KEY, ROUTE_LIST_KEYS } from "../src/config-format/content-keys";

const CAMEL_CASE = /^[a-z][a-zA-Z0-9]*$/;

describe("content type configuration keys", () => {
  it("names the route and menu list of every content type in camelCase", () => {
    expect(ROUTE_LIST_KEYS).toEqual(["routesMd", "routesSourceViewer", "routesHtml", "routesVideo", "routesAudio", "routesPdf", "routesMmd", "routesCode", "routesDownloads", "routesHome", "routesLinks"]);
    expect(MENU_LIST_KEYS).toEqual([
      "menusHeaderMd", "menusHeaderSourceViewer", "menusHeaderHtml", "menusHeaderVideo", "menusHeaderAudio", "menusHeaderPdf", "menusHeaderMmd", "menusHeaderCode", "menusHeaderDownloads", "menusHeaderHome", "menusHeaderLinks",
    ]);
  });

  it("keeps the content type value apart from the keys derived from it", () => {
    expect(CONTENT_TYPE_IDS).toContain("source-viewer");
    expect(HIERARCHY_KEY["source-viewer"]).toBe("sourceViewer");
    for (const type of CONTENT_TYPE_IDS) {
      for (const key of [ROUTE_LIST_KEY[type], MENU_LIST_KEY[type], HIERARCHY_KEY[type]]) expect(key).toMatch(CAMEL_CASE);
    }
  });
});
