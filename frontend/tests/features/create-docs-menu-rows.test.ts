import { describe, expect, it } from "vitest";
import { removeMenuRow } from "@/page-slices/create-docs/model/menu-rows";
import { StudioError, type JsonObject, type Project } from "@/page-slices/create-docs/model/project";
import { VERSION_FOLDER, official, versionOf, withVersion } from "./create-docs-fixtures";

const file = (name: string, language = "en"): string => `${VERSION_FOLDER}${language}/md/${name}.md`;
const route = (id: number, name: string): JsonObject => ({ id, title: { en: name }, path: { en: file(name), pt: file(name, "pt") } });
const item = (id: number, name: string, submenus?: JsonObject[]): JsonObject =>
  ({ id, en: { title: name, pathClick: file(name) }, pt: { title: `${name} (pt)`, pathClick: file(name, "pt") }, ...(submenus ? { submenus } : {}) });
const row = (name: string) => ({ title: name, pathClick: file(name) });

/** A documentation with three texts, one of them under another in the menu, and a video opened by its id. */
function documentation(change: (config: JsonObject) => void = () => undefined): Project {
  const project = withVersion(official(), (config) => {
    config.routesMd = [route(1, "old"), route(2, "guide"), route(3, "deep")];
    config.routesVideo = [{ id: 5, title: { en: "Clip" }, video: { videoType: { en: "youtube" }, pathVideo: { en: "" } } }];
    config.menusHeaderMd = [item(1, "old"), item(2, "guide", [item(3, "deep")])];
    config.menusHeaderVideo = [{ id: 5, en: { title: "Clip", pathClick: "page:5" } }];
    change(config);
  });
  const texts = ["old", "guide", "deep"].flatMap(name => [[file(name), `# ${name}`], [file(name, "pt"), `# ${name}`]]);
  return { ...project, ...Object.fromEntries(texts) };
}

const idsOf = (files: Project, key: string): unknown[] => (versionOf(files)[key] as JsonObject[]).map(entry => entry.id);

describe("a row of the menu, removed where the menu draws it", () => {
  it("goes with the container only it opened, and with the files of that container", () => {
    const next = removeMenuRow(documentation(), row("old"));

    expect(idsOf(next, "menusHeaderMd")).toEqual([2]);
    expect(idsOf(next, "routesMd")).toEqual([2, 3]);
    expect(next[file("old")]).toBeUndefined();
    expect(next[file("old", "pt")]).toBeUndefined();
    expect(next[file("guide")]).toBe("# guide");
  });

  it("is found by what it says in any language of the documentation", () => {
    const next = removeMenuRow(documentation(), { title: "old (pt)", pathClick: file("old", "pt") });

    expect(idsOf(next, "routesMd")).toEqual([2, 3]);
  });

  it("goes with the rows under it, and with what each of them opened", () => {
    const next = removeMenuRow(documentation(), row("guide"));

    expect(idsOf(next, "menusHeaderMd")).toEqual([1]);
    expect(idsOf(next, "routesMd")).toEqual([1]);
    expect(next[file("deep")]).toBeUndefined();
  });

  it("is removed alone when it is under another, which keeps its place", () => {
    const next = removeMenuRow(documentation(), row("deep"));

    expect(versionOf(next).menusHeaderMd).toEqual([item(1, "old"), item(2, "guide", [])]);
    expect(idsOf(next, "routesMd")).toEqual([1, 2]);
  });

  it("takes every row of its menu when it is the heading of one, and leaves the other menus", () => {
    const next = removeMenuRow(documentation(), { title: "Texts", pathClick: "", section: "md" });

    expect(versionOf(next).menusHeaderMd).toEqual([]);
    expect(versionOf(next).routesMd).toEqual([]);
    expect(idsOf(next, "menusHeaderVideo")).toEqual([5]);
    expect(idsOf(next, "routesVideo")).toEqual([5]);
  });

  it("goes with a container that is opened by its id", () => {
    const next = removeMenuRow(documentation(), { title: "Clip", pathClick: "page:5" });

    expect(versionOf(next).menusHeaderVideo).toEqual([]);
    expect(versionOf(next).routesVideo).toEqual([]);
  });

  it("leaves a container another row still opens", () => {
    const files = documentation((config) => {
      (config.menusHeaderMd as JsonObject[]).push({ id: 9, en: { title: "Old again", pathClick: file("old") } });
    });

    const next = removeMenuRow(files, row("old"));

    expect(idsOf(next, "menusHeaderMd")).toEqual([2, 9]);
    expect(idsOf(next, "routesMd")).toEqual([1, 2, 3]);
    expect(next[file("old")]).toBe("# old");
  });

  it("leaves a container a page made of several still shows", () => {
    const files = documentation((config) => {
      config.pages = [{ id: 40, blocks: [{ type: "md", routeId: 1 }, { type: "video", routeId: 5 }] }];
    });

    const next = removeMenuRow(files, row("old"));

    expect(idsOf(next, "menusHeaderMd")).toEqual([2]);
    expect(idsOf(next, "routesMd")).toEqual([1, 2, 3]);
  });

  it("goes with the page made of several it opened, and with the containers only that page showed", () => {
    const files = documentation((config) => {
      config.routesMd = [...(config.routesMd as JsonObject[]), route(6, "part")];
      config.pages = [{ id: 40, blocks: [{ type: "md", routeId: 6 }, { type: "video", routeId: 5 }] }];
      (config.menusHeaderMd as JsonObject[]).push({ id: 40, en: { title: "Both", pathClick: "page:40" } });
    });

    const next = removeMenuRow({ ...files, [file("part")]: "# part" }, { title: "Both", pathClick: "page:40" });

    expect(versionOf(next).pages).toEqual([]);
    expect(idsOf(next, "routesMd")).toEqual([1, 2, 3]);
    expect(next[file("part")]).toBeUndefined();
    // The video is still opened by its own row.
    expect(idsOf(next, "routesVideo")).toEqual([5]);
  });

  it("is removed alone when it opens nothing of the documentation", () => {
    const files = documentation((config) => {
      (config.menusHeaderMd as JsonObject[]).push({ id: 9, en: { title: "Elsewhere", pathClick: "https://example.test/" } });
    });

    const next = removeMenuRow(files, { title: "Elsewhere", pathClick: "https://example.test/" });

    expect(idsOf(next, "menusHeaderMd")).toEqual([1, 2]);
    expect(versionOf(next).routesMd).toEqual(versionOf(files).routesMd);
  });

  it("is refused when the menu has no such row", () => {
    expect(() => removeMenuRow(documentation(), { title: "Gone", pathClick: file("gone") })).toThrow(StudioError);
    expect(() => removeMenuRow(documentation(), { title: "Homes", pathClick: "", section: "home" })).toThrow(StudioError);
  });
});
