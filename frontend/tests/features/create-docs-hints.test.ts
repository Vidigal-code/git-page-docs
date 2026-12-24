import { describe, expect, it } from "vitest";
import { CONTENT_TYPE_IDS } from "@gitpagedocs/tools/config-format";
import { loadMemoryDocsData } from "@/entities/docs/api/load-memory-docs-data";
import { COMPOSED_PAGE, addContainer } from "@/page-slices/create-docs/model/containers";
import { PLAIN_HINTS, withNewItem, withValueAt } from "@/page-slices/create-docs/model/form";
import { documentHints, formHints } from "@/page-slices/create-docs/model/hints";
import { readPart, writePart, type PartRef } from "@/page-slices/create-docs/model/parts";
import { blankProject, format, root, type JsonObject, type JsonValue, type Project } from "@/page-slices/create-docs/model/project";
import { searchProject } from "@/page-slices/create-docs/model/search";
import { withVersion } from "./create-docs-fixtures";

const LANGUAGES = ["en", "pt", "es"];
const VERSION = "gitpagedocs/docs/versions/0.0.1/";
const LAYOUTS = { layoutsConfig: { layouts: [] }, themes: {} };

function official(): Project {
  const version = "gitpagedocs/docs/versions/9.9.9/";
  return {
    [root]: format({
      site: { name: "Official", defaultLanguage: "en", languages: { en: true, pt: true, es: true } },
      versionControl: { versions: [{ id: "9.9.9", path: `${version}config.json` }, { id: "8.0.0", path: "gitpagedocs/docs/versions/8.0.0/config.json" }] },
    }),
    [`${version}config.json`]: format({ routesMd: [{ id: 1, title: { en: "Old" }, path: { en: `${version}en/md/old.md` } }] }),
    [`${version}en/md/old.md`]: "# Old",
  };
}

const blank = (): Project => blankProject(official(), "Mine");
const sources = (files: Project, ref: PartRef) => ({ files, ref, themes: [], siteDefaults: { name: "", footerEnabled: true }, language: "pt", pageName: (id: number) => `Página #${id}` });
const hintsOf = (files: Project, ref: PartRef) => formHints(sources(files, ref));
const fileHintsOf = (files: Project, ref: PartRef) => documentHints(sources(files, ref));
const load = (files: Project) => loadMemoryDocsData({ readFile: path => (typeof files[path] === "string" ? files[path] : null), layouts: LAYOUTS });

describe("the choices of the fields of a part", () => {
  const themes = [{ id: "aurora-dark", label: "Aurora" }];
  const project = () => {
    const md = addContainer(blank(), { type: "md", title: "Text", languages: LANGUAGES });
    const video = addContainer(md.files, { type: "video", title: "Clip", languages: LANGUAGES });
    return addContainer(video.files, { type: COMPOSED_PAGE, title: "Both", languages: LANGUAGES });
  };

  it("offers the values of the fields that have a set of them", () => {
    const { files } = project();
    const video = hintsOf(files, { kind: "container", type: "video", id: 2 });
    const route = readPart(files, { kind: "container", type: "video", id: 2 }).value ?? null;

    expect(video.choices(["video", "videoType", "pt"], route)?.map(choice => choice.id)).toContain("youtube");
    expect(video.choices(["titlePosition"], route)?.map(choice => choice.id)).toEqual(["left", "center", "right"]);
    expect(video.choices(["title", "pt"], route)).toBeNull();
    expect(video.locked(["id"])).toBe(true);
    expect(video.locked(["title"])).toBe(false);

    const site = formHints({ ...sources(files, { kind: "site" }), themes });
    expect(site.choices(["defaultLanguage"], {})?.map(choice => choice.id)).toEqual(LANGUAGES);
    expect(site.choices(["defaultTheme"], {})).toEqual(themes);
    expect(hintsOf(files, { kind: "site" }).choices(["defaultTheme"], {})).toBeNull();
    expect(site.choices(["containerMode", "defaultMode"], {})?.map(choice => choice.id)).toEqual(["classic", "modern"]);
    // The styles a site allows are a list, each of its items chosen among the styles there are.
    expect(site.choices(["containerMode", "allowedModes", 0], {})?.map(choice => choice.id)).toEqual(["classic", "modern"]);
    expect(site.choices(["containerMode", "allowedModes"], {})).toBeNull();
    expect(site.locked(["id"])).toBe(false);
  });

  it("names what a menu item opens and what a page is made of", () => {
    const { files, id } = project();
    const menu = hintsOf(files, { kind: "menu" });
    expect(menu.choices(["menusHeaderMd", 0, "pt", "pathClick"], {})).toEqual([
      { id: "", label: "—" },
      { id: "gitpagedocs/docs/versions/0.0.1/pt/md/text.md", label: "Text · md 1" },
      { id: "page:2", label: "Clip · video 2" },
      { id: `page:${id}`, label: `Página #${id}` },
    ]);
    expect(menu.template(["menusHeaderMd"], {})).toEqual({ id: 0, en: { title: "", pathClick: "" }, pt: { title: "", pathClick: "" }, es: { title: "", pathClick: "" } });

    const page = hintsOf(files, { kind: "page", id });
    const composed = { id, blocks: [{ id: "block-1", type: "video", routeId: 0 }] };
    expect(page.choices(["blocks", 0, "type"], composed)?.map(choice => choice.id)).not.toContain("source-viewer");
    expect(page.choices(["blocks", 0, "routeId"], composed)).toEqual([{ id: "2", label: "Clip · video 2" }]);
    expect(page.template(["blocks"], composed)).toEqual({ id: "block-2", type: "md", routeId: 1 });
    expect(page.template(["anything"], composed)).toBe("");
  });
});

describe("what a part may be given and may go without", () => {
  it("offers a container the options of its type, and the settings of a site every setting a site takes", () => {
    const video = addContainer(blank(), { type: "video", title: "Clip", languages: LANGUAGES });
    const hints = hintsOf(video.files, { kind: "container", type: "video", id: video.id });
    const offered = Object.keys(hints.options([], {}));

    expect(offered).toEqual(expect.arrayContaining(["titlePosition", "marginTop", "browseAll", "videoSlug", "fullscreenEnabled"]));
    expect(offered).not.toContain("editable");
    // A container can go without its title and be given it again; what it is found by stays.
    expect(offered).toContain("title");
    expect(offered).not.toContain("id");
    expect(Object.keys(hints.options(["video"], { video: { videoType: {}, pathVideo: {} } }))).toEqual(["muted", "captions"]);
    expect(hintsOf(video.files, { kind: "site" }).options([], { name: "Mine" })).toMatchObject({ name: "", footerEnabled: true });
    expect(hintsOf(video.files, { kind: "page", id: 9 }).options([], {})).toEqual({});
    expect(PLAIN_HINTS.options([], {})).toEqual({});
    expect(PLAIN_HINTS.choices(["defaultLanguage"], {})).toBeNull();
  });

  it("offers a text every language of the documentation, the ones it is written in included", () => {
    const hints = hintsOf(official(), { kind: "container", type: "md", id: 1 });
    const route: JsonObject = { id: 1, title: { en: "Old" }, path: { en: "a.md" }, routeGuide: true };

    expect(hints.options(["title"], route)).toEqual({ en: "", pt: "", es: "" });
    expect(hints.options(["path"], route)).toEqual({ en: "", pt: "", es: "" });
    expect(Object.keys(hints.options([], route))).toEqual(expect.arrayContaining(["routeGuide", "titlePosition", "fullscreenEnabled"]));
  });

  it("offers a menu item its texts in the languages it lacks, and items under it", () => {
    const menu = hintsOf(official(), { kind: "menu" });
    const text = { title: "", pathClick: "" };

    expect(menu.options(["menusHeaderMd", 0], { menusHeaderMd: [{ id: 1, en: { title: "One", pathClick: "" } }] })).toEqual({ submenus: [], en: text, pt: text, es: text });
    expect(menu.options(["menusHeaderMd", 0, "submenus", 2], {})).toEqual({ submenus: [], en: text, pt: text, es: text });
    expect(menu.options(["menusHeaderMd", 0, "en"], { menusHeaderMd: [{ id: 1, en: { title: "One", pathClick: "" } }] })).toEqual({});
  });

  it("names the versions the studio can show, and a page made of containers as the user says it", () => {
    const composed = addContainer(blank(), { type: COMPOSED_PAGE, title: "Both", languages: LANGUAGES });

    expect(hintsOf(official(), { kind: "site" }).choices(["docsVersion"], {})).toEqual([{ id: "9.9.9", label: "9.9.9" }, { id: "8.0.0", label: "8.0.0" }]);
    expect(hintsOf(composed.files, { kind: "menu" }).choices(["menusHeaderMd", 0, "pt", "pathClick"], {})).toEqual([
      { id: "", label: "—" },
      { id: `page:${composed.id}`, label: `Página #${composed.id}` },
    ]);
  });
});

describe("what the form of the file of a container is helped with", () => {
  it("starts a link and a file to download with what each cannot do without, and offers the rest", async () => {
    const links = addContainer(blank(), { type: "links", title: "Sites", languages: ["en"] });
    const downloads = addContainer(links.files, { type: "downloads", title: "Files", languages: ["en"] });
    const linkHints = fileHintsOf(downloads.files, { kind: "container", type: "links", id: links.id });
    const downloadHints = fileHintsOf(downloads.files, { kind: "container", type: "downloads", id: downloads.id });

    expect(linkHints.template(["items"], {})).toEqual({ title: "", url: "" });
    expect(Object.keys(linkHints.options(["items", 0], {}))).toEqual(expect.arrayContaining(["description", "target", "button"]));
    expect(linkHints.choices(["items", 0, "target"], {})?.map(choice => choice.id)).toEqual(["newTab", "sameTab"]);
    expect(Object.keys(linkHints.options([], {}))).toEqual(expect.arrayContaining(["description", "columns", "pageSize", "button", "target"]));
    expect(downloadHints.template(["items"], {})).toEqual({ title: "", file: "" });
    expect(Object.keys(downloadHints.options(["items", 3], {}))).toEqual(expect.arrayContaining(["description", "size", "url", "fileName", "button"]));
    expect(Object.keys(downloadHints.options([], {}))).not.toContain("target");
    expect(downloadHints.choices(["button", "width"], {})?.map(choice => choice.id)).toEqual(["auto", "full"]);

    // A link written through its form is shown with no problem to report.
    const ref = { kind: "container", type: "links", id: links.id } as const;
    const part = readPart(downloads.files, ref);
    const document = part.documents[0];
    const written = withValueAt(withNewItem(JSON.parse(document.text) as JsonValue, ["items"], linkHints.template(["items"], {})), ["items", 0], { title: "Site", url: "https://example.com/" });
    const saved = writePart(downloads.files, ref, { ...part, documents: [{ ...document, text: format(written) }] });
    const shown = (await load(saved))?.pages.find(page => page.id === links.id)?.links?.documentByLanguage.en;
    expect(shown?.issues).toEqual([]);
    expect(shown?.items.map(item => item.url)).toEqual(["https://example.com/"]);
  });

  it("offers what a cover may be given, and starts each of its lists with what an entry needs", () => {
    const text = addContainer(blank(), { type: "md", title: "Text", languages: ["en"] });
    const cover = addContainer(text.files, { type: "home", title: "Cover", languages: ["en"] });
    const hints = fileHintsOf(cover.files, { kind: "container", type: "home", id: cover.id });

    expect(Object.keys(hints.options([], {}))).toEqual(expect.arrayContaining(["eyebrow", "subtitle", "introduction", "actions", "features", "sections", "video", "audio", "image", "navigation", "motion", "sideMargin", "align"]));
    expect(hints.template(["actions"], {})).toEqual({ label: "", route: text.id });
    expect(hints.template(["features"], {})).toEqual({ title: "" });
    expect(hints.template(["sections"], {})).toEqual({ type: "text", title: "", text: "" });
    expect(hints.template(["sections", 0, "images"], {})).toEqual({ file: "", alt: "" });
    expect(hints.template(["sections", 0, "cards"], {})).toEqual({ title: "" });
    expect(hints.template(["sections", 0, "links"], {})).toEqual({ label: "", route: text.id });
    expect(Object.keys(hints.options(["sections", 0], {}))).toEqual(expect.arrayContaining(["images", "video", "audio", "links", "cards", "motion"]));
    expect(Object.keys(hints.options(["actions", 0], {}))).toEqual(expect.arrayContaining(["url", "style", "open", "icon"]));
    expect(Object.keys(hints.options(["video"], {}))).toEqual(expect.arrayContaining(["file", "provider", "poster", "captions"]));
    expect(hints.choices(["sections", 0, "type"], {})?.map(choice => choice.id)).toEqual(["text", "images", "video", "audio", "links", "cards"]);
    expect(hints.choices(["actions", 0, "style"], {})?.map(choice => choice.id)).toEqual(["primary", "secondary"]);
    expect(hints.choices(["actions", 0, "route"], {})).toEqual([{ id: String(text.id), label: `Text · md ${text.id}` }, { id: String(cover.id), label: `Cover · home ${cover.id}` }]);
    expect(hints.choices(["title"], {})).toBeNull();
    expect(hints.locked(["title"])).toBe(false);
  });

  it("knows the file of a container when it is edited on its own, among the files, and nothing of any other file", () => {
    const links = addContainer(blank(), { type: "links", title: "Sites", languages: ["en"] });
    const path = `${VERSION}en/links/sites.json`;

    expect(hintsOf(links.files, { kind: "file", path }).template(["items"], {})).toEqual({ title: "", url: "" });
    expect(hintsOf(links.files, { kind: "file", path: root }).template(["items"], {})).toBe("");
    expect(fileHintsOf(links.files, { kind: "menu" }).options([], {})).toEqual({});
    expect(fileHintsOf(blank(), { kind: "container", type: "md", id: 1 }).template(["items"], {})).toBe("");
  });
});

describe("a page that several containers are read in", () => {
  it("is offered once to what goes to a page, whatever it shows", () => {
    const text = addContainer(blank(), { type: "md", title: "Text", languages: LANGUAGES });
    const cover = addContainer(text.files, { type: "home", title: "Cover", languages: LANGUAGES });
    // A video with the number of the text is read on the same page, above or under it.
    const files = withVersion(cover.files, (config) => {
      config.routesVideo = [{ id: text.id, title: { en: "Clip" }, video: { pathVideo: { en: "https://example.com/clip" }, videoType: { en: "youtube" } } }];
    });
    const hints = fileHintsOf(files, { kind: "container", type: "home", id: cover.id });

    // Two options with one value are one page twice, and no list is drawn with both.
    expect(hints.choices(["actions", 0, "route"], {})).toEqual([{ id: String(text.id), label: `Text · md ${text.id}` }, { id: String(cover.id), label: `Cover · home ${cover.id}` }]);
  });
});

describe("searching the pages made of containers", () => {
  it("lists each by its number and by what it is made of, in no language of its own", () => {
    const text = addContainer(blank(), { type: "md", title: "Text", languages: ["en"] });
    const composed = addContainer(text.files, { type: COMPOSED_PAGE, title: "Both", languages: ["en"] });
    const ref = { kind: "page", id: composed.id } as const;
    const part = readPart(composed.files, ref);
    const files = writePart(composed.files, ref, { ...part, value: { id: composed.id, blocks: [{ id: "a", type: "md", routeId: text.id }] } });

    expect(searchProject(files, `#${composed.id}`, "pt").filter(entry => entry.group === "pages")).toEqual([
      { group: "pages", ref, title: `#${composed.id}`, detail: `md ${text.id}`, opens: composed.id },
    ]);
  });
});

describe("the settings a group of the site may be given", () => {
  const files: Project = {
    [root]: format({
      site: { name: "Mine", defaultLanguage: "en", languages: { en: true, pt: true } },
      versionControl: { versions: [{ id: "0.0.1", path: `${VERSION}config.json` }] },
    }),
    [`${VERSION}config.json`]: format({ routesMd: [] }),
  };
  const siteDefaults = {
    name: "",
    footerEnabled: true,
    containerMode: { enabled: true, defaultMode: "classic", modern: { header: { shadow: "none", blur: "0px" }, menu: { docked: true, itemAlignment: "left" } } },
    audioTracks: [{ url: "", type: "mp3" }],
  };
  const hints = (ref: PartRef) => formHints({ ...sources(files, ref), siteDefaults });
  const site = hints({ kind: "site" });

  it("offers, inside a group, what a site starts that group with", () => {
    const value = { name: "Mine", containerMode: { enabled: true } };
    expect(site.options(["containerMode"], value)).toEqual(siteDefaults.containerMode);
    expect(site.options(["containerMode", "modern"], value)).toEqual(siteDefaults.containerMode.modern);
    expect(site.options(["containerMode", "modern", "header"], value)).toEqual({ shadow: "none", blur: "0px" });
  });

  it("offers nothing for a group no site takes and for a single value", () => {
    const value = { name: "Mine", own: { a: 1 }, audioTracks: [{ url: "x" }] };
    expect(site.options(["own"], value)).toEqual({});
    expect(site.options(["footerEnabled"], value)).toEqual({});
    expect(site.options(["own", "a"], value)).toEqual({});
  });

  it("offers an item of a list what it may say besides what it cannot do without", () => {
    expect(Object.keys(site.options(["audioTracks", 0], { audioTracks: [{ url: "x", type: "mp3" }] }))).toEqual(["title", "sourceLabel", "captions"]);
  });

  it("still offers the other languages for a text written in some of them", () => {
    expect(site.options(["headerName"], { headerName: { en: "Mine" } })).toEqual({ en: "", pt: "" });
  });

  it("offers the settings of a site to the site alone", () => {
    expect(hints({ kind: "menu" }).options(["containerMode"], { containerMode: {} })).toEqual({});
  });

  it("names the sides an entry of the menu stands at and the lines a link is drawn with", () => {
    expect(site.choices(["containerMode", "modern", "menu", "itemAlignment"], {})?.map(choice => choice.id)).toEqual(["left", "center", "right"]);
    expect(site.choices(["containerMode", "modern", "link", "decoration"], {})?.map(choice => choice.id)).toEqual(["none", "underline"]);
    expect(site.choices(["containerMode", "modern", "link", "hoverDecoration"], {})?.map(choice => choice.id)).toEqual(["none", "underline"]);
    expect(site.choices(["containerMode", "modern", "header", "shadow"], {})).toBeNull();
  });
});

describe("the JSON context of a site", () => {
  const files: Project = {
    [root]: format({
      site: { name: "Mine", defaultLanguage: "en", languages: { en: true, pt: true } },
      versionControl: { versions: [{ id: "0.0.1", path: `${VERSION}config.json` }] },
    }),
    [`${VERSION}config.json`]: format({ routesMd: [] }),
  };
  const jsonContext = { enabled: true, fileName: "contextjsondocs.json", versions: "latest", include: { menus: true, layouts: true }, contentTypes: ["md", "video"] };
  const site = formHints({ ...sources(files, { kind: "site" }), siteDefaults: { name: "", jsonContext } });

  it("offers the versions the file is written for", () => {
    expect(site.choices(["jsonContext", "versions"], {})?.map(choice => choice.id)).toEqual(["latest", "all"]);
  });

  it("offers the kinds of content the file describes, for each one it lists", () => {
    expect(site.choices(["jsonContext", "contentTypes", 0], {})?.map(choice => choice.id)).toEqual([...CONTENT_TYPE_IDS]);
    expect(site.choices(["jsonContext", "contentTypes", 3], {})?.map(choice => choice.id)).toEqual([...CONTENT_TYPE_IDS]);
  });

  it("leaves the versions of the documentation and the other lists as they are written", () => {
    expect(site.choices(["versionControl", "versions"], {})).toBeNull();
    expect(site.choices(["audioTracks", 0], {})).toBeNull();
    expect(site.choices(["jsonContext", "fileName"], {})).toBeNull();
  });

  it("offers, inside the group, what a site starts it with", () => {
    expect(site.options(["jsonContext"], { name: "Mine", jsonContext: { enabled: true } })).toEqual(jsonContext);
    expect(site.options(["jsonContext", "include"], { name: "Mine", jsonContext: { include: { menus: false } } })).toEqual({ menus: true, layouts: true });
  });
});
