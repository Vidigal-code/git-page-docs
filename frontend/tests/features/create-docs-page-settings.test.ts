import { describe, expect, it } from "vitest";
import { pageSettingsReader, visibleParts, withPageSetting, type PagePartRef } from "@/page-slices/create-docs/model/in-place/page-settings";
import { DEFAULT_CARD_PAGE_SIZE, resolveCardColumns } from "@/entities/docs";
import { readPart } from "@/page-slices/create-docs/model/parts";
import { format, isJsonObject, siteOf, type JsonObject, type JsonValue, type Project } from "@/page-slices/create-docs/model/project";
import { VERSION_FOLDER, official, versionOf, withVersion } from "./create-docs-fixtures";

const TEXT = { type: "md", id: 1 } as const;
const GUIDE: PagePartRef = { part: "guide", container: TEXT };

const said = (files: Project, ref: PagePartRef, language = "en"): Record<string, JsonValue | undefined> =>
  Object.fromEntries(pageSettingsReader(files, language)(ref).map(({ id, value }) => [id, value]));
const routeOf = (files: Project, type: "md" | "html" | "home" = "md", id = 1): JsonObject => {
  const { value } = readPart(files, { kind: "container", type, id });
  if (!isJsonObject(value)) throw new Error("A route is an object");
  return value;
};
const withRoute = (options: JsonObject): Project => withVersion(official(), (config) => {
  config.routesMd = [{ ...((config.routesMd as JsonObject[])[0]), ...options }];
});
const change = (files: Project, ref: PagePartRef, id: string, value: JsonValue, reach: "page" | "site" = "page", language = "en"): Project =>
  withPageSetting(files, ref, { id: id as never, language, value, reach });

describe("what a part of a page is set to", () => {
  it("is what its container says, or else the site, or else what every site starts with", () => {
    expect(said(official(), GUIDE).position).toBe("right");
    const bySite = change(official(), GUIDE, "position", "left", "site");
    expect(said(bySite, GUIDE).position).toBe("left");
    expect(said(change(bySite, GUIDE, "position", "right"), GUIDE).position).toBe("right");
  });

  it("is where the guide is drawn: one at the center is above the text only where it is asked to be, and at its right otherwise", () => {
    expect(said(withRoute({ routeGuideBrandContainerTop: true }), GUIDE).position).toBe("center");
    expect(said(withRoute({ routeGuideBrandPosition: "left", routeGuideBrandContainerTop: true }), GUIDE).position).toBe("left");

    const above = change(official(), GUIDE, "position", "center");
    expect(routeOf(above)).toMatchObject({ routeGuideBrandPosition: "center", routeGuideBrandContainerTop: true });
    expect(said(above, GUIDE).position).toBe("center");
    expect(said(change(above, GUIDE, "position", "right"), GUIDE).position).toBe("right");

    const every = change(official(), GUIDE, "position", "center", "site");
    expect(siteOf(every)).toMatchObject({ routeGuideBrandPositionDefault: "center", routeGuideBrandContainerTopDefault: true });
    expect(said(every, GUIDE).position).toBe("center");
  });

  it("is where the entries of the guide stand on the page, while nothing says it", () => {
    const alignment = (files: Project, style?: "classic" | "modern"): unknown => pageSettingsReader(files, "en", style)(GUIDE).find(({ id }) => id === "textAlign")?.value;
    expect(alignment(official(), "classic")).toBe("center");
    expect(alignment(change(official(), GUIDE, "position", "left"), "classic")).toBe("left");
    expect(alignment(official(), "modern")).toBe("left");
    expect(alignment(change(official(), GUIDE, "textAlign", "right"), "modern")).toBe("right");
  });

  it("is, for the cards of a list that says nothing of them, how the page places them", () => {
    const LINKS = `${VERSION_FOLDER}en/links/all.json`;
    const list: PagePartRef = { part: "container", container: { type: "links", id: 7 } };
    const withCards = (count: number, own: JsonObject = {}): Project => ({
      ...withVersion(official(), (config) => { config.routesLinks = [{ id: 7, title: { en: "Links" }, path: { en: LINKS } }]; }),
      [LINKS]: format({ items: Array.from({ length: count }, (_, position) => ({ title: `Site ${position}`, url: "https://a.example" })), ...own }),
    });
    for (const count of [1, 2, 5]) expect(said(withCards(count), list)).toMatchObject({ columns: resolveCardColumns(count), pageSize: DEFAULT_CARD_PAGE_SIZE });
    expect(said(withCards(5, { columns: 3, pageSize: 9 }), list)).toMatchObject({ columns: 3, pageSize: 9 });
  });

  it("may be left to the page again: a container as tall as its page asks for says nothing of its height", () => {
    const html: PagePartRef = { part: "container", container: { type: "html", id: 5 } };
    const tall = withVersion(official(), (config) => { config.routesHtml = [{ id: 5, title: { en: "Page" }, url: "https://a.example", container: 900 }]; });
    const height = (files: Project) => pageSettingsReader(files, "en")(html).find(({ id }) => id === "height");
    expect(height(tall)).toMatchObject({ value: 900, isAutomatic: true });
    const free = change(tall, html, "height", null);
    expect(routeOf(free, "html", 5)).not.toHaveProperty("container");
    expect(height(free)?.value).toBeUndefined();
  });

  it("is not the address of a page that is a file: that one is written in its editor", () => {
    const html: PagePartRef = { part: "container", container: { type: "html", id: 5 } };
    const withHtml = (options: JsonObject): Project => withVersion(official(), (config) => {
      config.routesHtml = [{ id: 5, title: { en: "Page" }, ...options }];
    });
    expect(Object.keys(said(withHtml({ url: "https://a.example" }), html))).toContain("address");
    expect(Object.keys(said(withHtml({ path: { en: "a.html" }, url: "https://a.example" }), html))).not.toContain("address");
  });

  it("is said for one page, or for all of them by the site alone", () => {
    const page = change(official(), GUIDE, "position", "right");
    expect(routeOf(page).routeGuideBrandPosition).toBe("right");
    expect(siteOf(page)).toEqual(siteOf(official()));

    const all = change(page, GUIDE, "position", "left", "site");
    expect(siteOf(all).routeGuideBrandPositionDefault).toBe("left");
    expect(routeOf(all)).not.toHaveProperty("routeGuideBrandPosition");
  });

  it("says whether what is set is of this page or of every one", () => {
    const reachOf = (files: Project): unknown => pageSettingsReader(files, "en")(GUIDE).find(({ id }) => id === "position")?.reach;
    expect(reachOf(official())).toBe("site");
    expect(reachOf(change(official(), GUIDE, "position", "right"))).toBe("page");
    expect(pageSettingsReader(official(), "en")({ part: "documentNavigation" }).map(({ reaches }) => reaches.join())).toEqual(
      pageSettingsReader(official(), "en")({ part: "documentNavigation" }).map(() => "site"),
    );
  });

  it("is told apart for each action of a container, and leaves no empty group behind", () => {
    const copy: PagePartRef = { part: "actions", name: "copy", container: TEXT };
    expect(said(official(), copy)).toMatchObject({ visible: true, icon: "FiCopy", align: "right", iconSize: "1.2rem" });
    const page = change(change(official(), copy, "visible", false), copy, "icon", "FiClipboard");
    expect(routeOf(page).actions).toEqual({ controls: { copy: false }, icons: { copy: "FiClipboard" } });
    expect(said(page, { ...copy, name: "download" })).toMatchObject({ visible: true, icon: "FiDownload" });

    const all = change(change(page, copy, "visible", false, "site"), copy, "icon", "FiClipboard", "site");
    expect(siteOf(all).containerActions).toEqual({ controls: { copy: false }, icons: { copy: "FiClipboard" } });
    expect(routeOf(all)).not.toHaveProperty("actions");
  });

  it("shows the full screen again for a container that had it turned off by its own switch", () => {
    const fullscreen: PagePartRef = { part: "actions", name: "fullscreen", container: TEXT };
    const off = withRoute({ fullscreenEnabled: false });
    expect(said(off, fullscreen).visible).toBe(false);
    const on = change(off, fullscreen, "visible", true);
    expect(routeOf(on).fullscreenEnabled).toBe(true);
    expect(said(on, fullscreen).visible).toBe(true);
  });

  it("writes a title in the language it is read in, and the menu that carried it follows", () => {
    const title: PagePartRef = { part: "title", container: TEXT };
    const next = change(official(), title, "text", "New", "page");
    expect(routeOf(next).title).toEqual({ en: "New" });
    expect(versionOf(next).menusHeaderMd).toMatchObject([{ en: { title: "New" } }]);
    expect(routeOf(change(next, title, "text", "Novo", "page", "pt")).title).toEqual({ en: "New", pt: "Novo" });
    expect(said(next, title, "pt").text).toBe("New");
  });

  it("keeps a text that was one for every language in the others when one of them is written", () => {
    const button: PagePartRef = { part: "buttons", name: "0", container: TEXT };
    const next = change(withRoute({ buttons: { items: [{ label: "Go", route: 1 }] } }), button, "text", "Ir", "page", "pt");
    expect(routeOf(next).buttons).toEqual({ items: [{ label: { en: "Go", pt: "Ir", es: "Go" }, route: 1 }] });
  });

  it("gives an address to every language that said the same one", () => {
    const files = withVersion(official(), (config) => {
      config.routesHtml = [{ id: 2, title: { en: "Frame" }, url: { en: "https://a.example", pt: "https://a.example", es: "https://es.example" } }];
    });
    const frame: PagePartRef = { part: "container", container: { type: "html", id: 2 } };
    expect(said(files, frame).address).toBe("https://a.example");
    expect(routeOf(change(files, frame, "address", "https://b.example"), "html", 2).url).toEqual({ en: "https://b.example", pt: "https://b.example", es: "https://es.example" });
  });

  it("is written in the file of every language for a cover, which keeps its look there", () => {
    const path = (language: string): string => `${VERSION_FOLDER}${language}/home/cover.json`;
    const files: Project = {
      ...withVersion(official(), (config) => {
        config.routesHome = [{ id: 3, title: { en: "Cover" }, path: { en: path("en"), pt: path("pt") } }];
      }),
      [path("en")]: format({ title: "Hello" }),
      [path("pt")]: format({ title: "Olá", align: "start" }),
    };
    const cover: PagePartRef = { part: "container", container: { type: "home", id: 3 } };
    const next = change(files, cover, "coverAlign", "center");
    expect(JSON.parse(String(next[path("en")]))).toEqual({ title: "Hello", align: "center" });
    expect(JSON.parse(String(next[path("pt")]))).toEqual({ title: "Olá", align: "center" });
    expect(said(next, cover, "pt").coverAlign).toBe("center");
  });

  it("is of the site alone for what every page shares", () => {
    const documents: PagePartRef = { part: "documentNavigation" };
    expect(said(official(), documents)).toMatchObject({ visible: true, align: "center", display: "icon", previousIcon: "LuChevronLeft", nextIcon: "LuChevronRight" });
    const next = change(official(), documents, "nextIcon", "FiArrowRight");
    expect(siteOf(next).icons).toEqual({ documentNext: { tag: "FiArrowRight" } });
    expect(said(next, documents).nextIcon).toBe("FiArrowRight");
  });

  it("is what the container that shows the pages says, for a page that says nothing of its own", () => {
    const files = withVersion(official(), (config) => {
      config.routesMd = [...(config.routesMd as JsonObject[]), { id: 2, title: { en: "All" }, routeGuideBrandPosition: "right", pagination: { items: [{ routeId: 1 }] } }];
    });
    const guide: PagePartRef = { ...GUIDE, owner: { type: "md", id: 2 } };
    expect(said(files, guide).position).toBe("right");
    // It is changed where it is said, so every page of the container follows.
    const next = change(files, guide, "position", "left");
    expect(routeOf(next, "md", 2).routeGuideBrandPosition).toBe("left");
    expect(routeOf(next)).not.toHaveProperty("routeGuideBrandPosition");
    // What nobody says is said by the page that is read.
    expect(routeOf(change(files, guide, "visible", true)).routeGuideBrand).toBe(true);
  });

  it("is what the version says for every page, unless the page says otherwise", () => {
    const title: PagePartRef = { part: "title", container: TEXT };
    const files = withVersion(official(), (config) => {
      config.routeDefaults = { titleIsVisible: true };
    });
    const visible = (project: Project): unknown => pageSettingsReader(project, "en")(title).find(({ id }) => id === "visible");
    expect(visible(files)).toMatchObject({ value: true, reach: "site", reaches: ["page", "site"] });
    const page = change(files, title, "visible", false);
    expect(visible(page)).toMatchObject({ value: false, reach: "page" });
    expect(versionOf(page).routeDefaults).toEqual({ titleIsVisible: true });
  });

  it("is what the version says before what the container that shows the page says, as the page reads them", () => {
    const files = withVersion(official(), (config) => {
      config.routeDefaults = { titlePosition: "left" };
      config.routesMd = [...(config.routesMd as JsonObject[]), { id: 2, title: { en: "All" }, titlePosition: "right", pagination: { items: [{ routeId: 1 }] } }];
    });
    const title: PagePartRef = { part: "title", container: TEXT, owner: { type: "md", id: 2 } };
    expect(said(files, title).align).toBe("left");
    const next = change(files, title, "align", "center");
    expect(said(next, title).align).toBe("center");
    expect(routeOf(next).titlePosition).toBe("center");
  });

  it("keeps what else the version says of the same group when a page has its own", () => {
    const actions = { alignment: "left", controls: { download: false } };
    const files = withVersion(official(), (config) => {
      config.routeDefaults = { actions };
    });
    const copy: PagePartRef = { part: "actions", name: "copy", container: TEXT };
    const next = change(files, copy, "visible", false);
    expect(routeOf(next).actions).toEqual({ alignment: "left", controls: { download: false, copy: false } });
    expect(said(next, copy)).toMatchObject({ align: "left", visible: false });
    expect(versionOf(next).routeDefaults).toEqual({ actions });
  });

  it("is said for all the pages in the place of what each of them, and the version, said", () => {
    const files = withVersion(official(), (config) => {
      config.routeDefaults = { routeGuideBrandPosition: "right", routeGuide: true };
      config.routesMd = [{ ...((config.routesMd as JsonObject[])[0]), routeGuideBrandPosition: "right" }, { id: 2, title: { en: "Other" }, routeGuideBrandPosition: "center" }];
    });
    const all = change(files, GUIDE, "position", "left", "site");
    expect(siteOf(all).routeGuideBrandPositionDefault).toBe("left");
    expect([1, 2].map(id => said(all, { part: "guide", container: { type: "md", id } }).position)).toEqual(["left", "left"]);
    expect(versionOf(all).routeDefaults).toEqual({ routeGuide: true });
  });

  it("is said for all the pages by the version, for what a site has no option for", () => {
    const title: PagePartRef = { part: "title", container: TEXT };
    const files = withVersion(official(), (config) => {
      config.routesMd = [...(config.routesMd as JsonObject[]), { id: 2, title: { en: "Other" }, titleIsVisible: true }];
    });
    const all = change(files, title, "visible", false, "site");
    expect(versionOf(all).routeDefaults).toEqual({ titleIsVisible: false });
    expect(siteOf(all)).toEqual(siteOf(files));
    expect(routeOf(all, "md", 2)).not.toHaveProperty("titleIsVisible");
    // The text of a title is of its page alone.
    expect(pageSettingsReader(files, "en")(title).find(({ id }) => id === "text")?.reaches).toEqual(["page"]);
    expect(said(change(files, title, "text", "New", "site"), title).text).toBe("New");
  });

  it("shows the full screen of every container again, also of one that had it off by its own switch or never had it", () => {
    const files = withVersion(withRoute({ fullscreenEnabled: false }), (config) => {
      config.routesPdf = [{ id: 7, title: { en: "File" }, pdf: { pathPdf: { en: "a.pdf" } } }];
    });
    const fullscreen = (container: PagePartRef["container"]): PagePartRef => ({ part: "actions", name: "fullscreen", container });
    const pdf = fullscreen({ type: "pdf", id: 7 });
    expect([said(files, fullscreen(TEXT)).visible, said(files, pdf).visible]).toEqual([false, false]);
    expect(said(change(files, pdf, "visible", true), pdf).visible).toBe(true);
    const all = change(files, fullscreen(TEXT), "visible", true, "site");
    expect([said(all, fullscreen(TEXT)).visible, said(all, pdf).visible]).toEqual([true, true]);
  });

  it("refuses what the part does not have", () => {
    expect(() => change(official(), GUIDE, "nextIcon", "FiArrowRight")).toThrow();
  });
});

describe("what is seen of a container", () => {
  const names = (type: "md" | "html" | "home"): string[] =>
    visibleParts({ container: { type, id: 1 } }).map(({ part, name }) => (name === undefined ? part : `${part}.${name}`));

  it("lists each thing its page can show or leave out", () => {
    expect(names("md")).toEqual([
      "title", "description", "breadcrumb", "guide", "actions.copy", "actions.download", "actions.openAlone", "actions.fullscreen",
      "buttons", "pagination", "containerBackToTop", "documentNavigation", "backToTop", "footer",
    ]);
    expect(names("html")).not.toEqual(expect.arrayContaining(["guide"]));
    expect(names("home")).not.toContain("title");
  });

  it("is turned on and off for each by the same settings", () => {
    for (const part of visibleParts({ container: TEXT })) {
      const before = said(official(), part).visible;
      expect(typeof before).toBe("boolean");
      const next = change(official(), part, "visible", !before);
      expect(said(next, part).visible).toBe(!before);
    }
  });
});
