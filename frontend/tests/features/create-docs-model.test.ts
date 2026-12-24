import { describe, expect, it } from "vitest";
import { CONTENT_TYPE_IDS } from "@gitpagedocs/tools/config-format";
import { loadMemoryDocsData } from "@/entities/docs/api/load-memory-docs-data";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { ADDABLE_TYPES, COMPOSED_PAGE, LANGUAGE, VERSION, addContainer, listContainers, openingLanguage, projectLanguages, removeComposedPage, removeContainer } from "@/page-slices/create-docs/model/containers";
import { VALUE_SHEET, canSave, closeSheets, contentField, openSheets, openingSheet, withSheetText, withSheetValue } from "@/page-slices/create-docs/model/editor";
import { blankLike, isLocalizedText, labelOf, valueAt, withMovedItem, withNewItem, withValueAt, withoutValueAt } from "@/page-slices/create-docs/model/form";
import { HISTORY_LIMIT, commit, redo, startHistory, undo } from "@/page-slices/create-docs/model/history";
import { readPart, writePart } from "@/page-slices/create-docs/model/parts";
import { PROBLEM_NAMES, blankProject, format, readConfig, root, sameProject, versionPath, type JsonObject, type Project } from "@/page-slices/create-docs/model/project";
import { searchProject } from "@/page-slices/create-docs/model/search";
import { commandOf, type Keystroke } from "@/page-slices/create-docs/model/shortcuts";

const LAYOUTS = { layoutsConfig: { layouts: [] }, themes: {} };
const LANGUAGES = ["en", "pt", "es"];

/** A documentation as the official one is kept, small enough to read. */
function official(): Project {
  const version = "gitpagedocs/docs/versions/9.9.9/";
  return {
    [root]: format({
      site: { name: "Official", defaultLanguage: "en", languages: { en: true, pt: true, es: true } },
      versionControl: { versions: [{ id: "9.9.9", path: `${version}config.json` }] },
    }),
    [`${version}config.json`]: format({ routesMd: [{ id: 1, title: { en: "Old" }, path: { en: `${version}en/md/old.md` } }] }),
    [`${version}en/md/old.md`]: "# Old",
    "gitpagedocs/langs/en.json": "{}",
    "gitpagedocs/icon.png": new Uint8Array([1]),
  };
}

const blank = (): Project => blankProject(official(), "Mine");
const versionOf = (files: Project): JsonObject => readConfig(files, versionPath(files));
const load = (files: Project) => loadMemoryDocsData({ readFile: path => (typeof files[path] === "string" ? files[path] : null), layouts: LAYOUTS });

describe("a documentation that starts from nothing", () => {
  it("keeps the settings and the texts of the site and has no page", async () => {
    const files = blank();
    expect(readConfig(files, root).site).toMatchObject({ name: "Mine", headerName: "Mine", defaultLanguage: "en" });
    expect(Object.keys(files).sort()).toEqual([root, "gitpagedocs/docs/versions/0.0.1/config.json", "gitpagedocs/icon.png", "gitpagedocs/langs/en.json"].sort());
    expect(projectLanguages(files)).toEqual(LANGUAGES);
    expect((await load(files))?.pages).toEqual([]);
  });

  it("opens in the language its site names when it is written in it, or else in the first it is written in", () => {
    const withSite = (site: JsonObject): Project => ({ ...official(), [root]: format({ ...readConfig(official(), root), site }) });

    expect(openingLanguage(official())).toBe("en");
    expect(openingLanguage(withSite({ defaultLanguage: "pt", languages: { en: true, pt: true } }))).toBe("pt");
    expect(openingLanguage(withSite({ defaultLanguage: "fr", languages: { es: true, pt: { enabled: true }, en: { enabled: false } } }))).toBe("es");
    expect(projectLanguages(withSite({ defaultLanguage: "fr" }))).toEqual(["fr"]);
    // A site that names no language is written in the one every site starts with.
    expect(projectLanguages(withSite({}))).toEqual(["en"]);
    expect(openingLanguage({ "gitpagedocs/docs/versions/1.0.0/config.json": "{}" })).toBe("en");
  });

  it("draws a container of every type as soon as it is added, with no problem to report", async () => {
    let files = blank();
    const ids: Record<string, number> = {};
    for (const type of CONTENT_TYPE_IDS) {
      const added = addContainer(files, { type, title: `My ${type}`, languages: LANGUAGES });
      files = added.files;
      ids[type] = added.id;
    }
    const data = await load(files);
    const page = (type: string) => data?.pages.find(candidate => candidate.id === ids[type]);

    expect(data?.availableLanguages).toEqual(LANGUAGES);
    expect(page("md")?.md?.markdownByLanguage.pt).toContain("My md");
    expect(page("html")?.html?.htmlByLanguage.es).toContain("<h1>My html</h1>");
    expect(page("source-viewer")?.sourceViewer?.routeId).toBe(ids["source-viewer"]);
    expect(page("video")?.video?.videoTypeByLanguage.en).toBe("youtube");
    expect(page("audio")?.audio?.audioTypeByLanguage.en).toBe("youtube");
    expect(page("pdf")?.pdf?.routeId).toBe(ids.pdf);
    for (const type of ["mmd", "code", "downloads", "home", "links"] as const) {
      expect(page(type)?.[type]?.documentByLanguage.en.issues, type).toEqual([]);
    }
    expect(listContainers(files).map(container => container.type)).toEqual([...CONTENT_TYPE_IDS]);
  });

  it("opens what was added from the menu, by its file or by its id", () => {
    const md = addContainer(blank(), { type: "md", title: "Guia rápido", languages: LANGUAGES });
    const video = addContainer(md.files, { type: "video", title: "Clip", languages: LANGUAGES });
    const config = versionOf(video.files);

    expect(config.menusHeaderMd).toEqual([{
      id: md.id,
      en: { title: "Guia rápido", pathClick: "gitpagedocs/docs/versions/0.0.1/en/md/guia-rápido.md" },
      pt: { title: "Guia rápido", pathClick: "gitpagedocs/docs/versions/0.0.1/pt/md/guia-rápido.md" },
      es: { title: "Guia rápido", pathClick: "gitpagedocs/docs/versions/0.0.1/es/md/guia-rápido.md" },
    }]);
    expect(config.menusHeaderVideo).toEqual([{ id: video.id, en: { title: "Clip", pathClick: `page:${video.id}` }, pt: { title: "Clip", pathClick: `page:${video.id}` }, es: { title: "Clip", pathClick: `page:${video.id}` } }]);
    expect(() => addContainer(video.files, { type: "md", title: "Guia rápido", languages: LANGUAGES })).toThrow("Page already exists");
    expect(() => addContainer(video.files, { type: "md", title: "  ", languages: LANGUAGES })).toThrow("Invalid title");
  });

  it("offers every type of container, a page made of containers and a version", async () => {
    expect(ADDABLE_TYPES).toEqual([...CONTENT_TYPE_IDS, COMPOSED_PAGE, VERSION, LANGUAGE]);
    const md = addContainer(blank(), { type: "md", title: "Text", languages: LANGUAGES });
    const composed = addContainer(md.files, { type: COMPOSED_PAGE, title: "Both", languages: LANGUAGES });
    const part = readPart(composed.files, { kind: "page", id: composed.id });
    const files = writePart(composed.files, { kind: "page", id: composed.id }, { ...part, value: { id: composed.id, blocks: [{ id: "text", type: "md", routeId: md.id }] } });

    const data = await load(files);
    expect(data?.pages.find(page => page.id === composed.id)?.blocks?.map(block => block.type)).toEqual(["md"]);
    expect(() => removeContainer(files, { type: "md", id: md.id })).toThrow(`#${composed.id}`);
    const removed = removeComposedPage(files, composed.id);
    expect(versionOf(removed).pages).toEqual([]);
    expect(JSON.stringify(versionOf(removed).menusHeaderMd)).not.toContain(`page:${composed.id}`);
    expect(() => removeComposedPage(removed, composed.id)).toThrow("no longer exists");
  });
});

describe("removing a container", () => {
  it("takes its files and its menu items, and leaves a heading that still has items under it", () => {
    const first = addContainer(blank(), { type: "md", title: "Parent", languages: LANGUAGES });
    const second = addContainer(first.files, { type: "md", title: "Child", languages: LANGUAGES });
    const menu = readPart(second.files, { kind: "menu" });
    const [parent, child] = (menu.value as JsonObject).menusHeaderMd as JsonObject[];
    const nested = writePart(second.files, { kind: "menu" }, { ...menu, value: { menusHeaderMd: [{ ...parent, submenus: [child] }] } });

    const withoutParent = removeContainer(nested, { type: "md", id: first.id });
    const [heading] = versionOf(withoutParent).menusHeaderMd as JsonObject[];
    expect(heading.en).toEqual({ title: "Parent", pathClick: "" });
    expect((heading.submenus as JsonObject[])[0].id).toBe(second.id);
    expect(withoutParent["gitpagedocs/docs/versions/0.0.1/en/md/parent.md"]).toBeUndefined();
    expect(withoutParent["gitpagedocs/docs/versions/0.0.1/en/md/child.md"]).toBe("# Child\n");

    const withoutBoth = removeContainer(withoutParent, { type: "md", id: second.id });
    expect(versionOf(withoutBoth).menusHeaderMd).toEqual([]);
    expect(() => removeContainer(withoutBoth, { type: "md", id: second.id })).toThrow("no longer exists");
  });
});

describe("the parts of a documentation that are edited at once", () => {
  const withVideo = () => addContainer(blank(), { type: "video", title: "Clip", languages: LANGUAGES });

  it("saves the form of a container and gives its new title to the menu item that carried the old one", () => {
    const { files, id } = withVideo();
    const ref = { kind: "container", type: "video", id } as const;
    const part = readPart(files, ref);
    const route = withValueAt(withValueAt(part.value ?? null, ["title", "pt"], "Vídeo"), ["video", "pathVideo", "pt"], "abc");

    const saved = writePart(files, ref, { ...part, value: route });

    expect(valueAt(readPart(saved, ref).value, ["video", "pathVideo", "pt"])).toBe("abc");
    const [item] = versionOf(saved).menusHeaderVideo as JsonObject[];
    expect(item.pt).toEqual({ title: "Vídeo", pathClick: `page:${id}` });
    expect(item.en).toEqual({ title: "Clip", pathClick: `page:${id}` });
    expect(() => writePart(files, ref, { ...part, value: { ...(route as JsonObject), id: id + 1 } })).toThrow("id cannot be changed");
    expect(() => writePart(files, ref, { ...part, value: [] })).toThrow("has to be an object");
  });

  it("writes the text of each language where the container says it is, and only the texts that were rewritten", () => {
    const { files, id } = addContainer(blank(), { type: "md", title: "Notes", languages: LANGUAGES });
    const ref = { kind: "container", type: "md", id } as const;
    const part = readPart(files, ref);
    expect(part.documents.map(document => document.language)).toEqual(LANGUAGES);
    const moved = "gitpagedocs/docs/versions/0.0.1/pt/md/notas.md";
    const documents = part.documents.map(document => (document.language === "pt" ? { ...document, text: "# Notas" } : document));

    const saved = writePart(files, ref, { value: withValueAt(part.value ?? null, ["path", "pt"], moved), documents });

    expect(saved[moved]).toBe("# Notas");
    expect(saved["gitpagedocs/docs/versions/0.0.1/pt/md/notes.md"]).toBeUndefined();
    expect(saved["gitpagedocs/docs/versions/0.0.1/en/md/notes.md"]).toBe("# Notes\n");
    expect(() => writePart(files, ref, { value: withValueAt(part.value ?? null, ["path", "pt"], "../outside.md"), documents })).toThrow("Invalid file path");
  });

  it("saves the settings of the site, the menus and any file", () => {
    const files = withVideo().files;
    const site = readPart(files, { kind: "site" });
    const renamed = writePart(files, { kind: "site" }, { ...site, value: withValueAt(site.value ?? null, ["name"], "Renamed") });
    expect(readConfig(renamed, root).site).toMatchObject({ name: "Renamed", defaultLanguage: "en" });
    expect(readConfig(renamed, root).versionControl).toEqual(readConfig(files, root).versionControl);
    expect(() => writePart(files, { kind: "site" }, { documents: [], value: "name" })).toThrow("has to be an object");
    expect(() => writePart(files, { kind: "menu" }, { documents: [], value: { menusHeaderMd: "none" } })).toThrow("menusHeaderMd");

    const labels = { kind: "file", path: "gitpagedocs/langs/en.json" } as const;
    expect(readPart(files, labels)).toEqual({ value: {}, documents: [] });
    expect(writePart(files, labels, { value: { langmenu: {} }, documents: [] })[labels.path]).toBe(format({ langmenu: {} }));

    const broken = { ...files, "gitpagedocs/notes.json": "{ not json" };
    const text = readPart(broken, { kind: "file", path: "gitpagedocs/notes.json" });
    expect(text.documents[0].text).toBe("{ not json");
    expect(writePart(broken, { kind: "file", path: "gitpagedocs/notes.json" }, { documents: [{ ...text.documents[0], text: "{}" }] })["gitpagedocs/notes.json"]).toBe("{}");
    expect(() => readPart(files, { kind: "file", path: "gitpagedocs/icon.png" })).toThrow("no longer exists");
  });
});

describe("the sheets of the editor", () => {
  it("opens the value of a part and each of its files on a sheet of its own", () => {
    const { files, id } = addContainer(blank(), { type: "links", title: "Sites", languages: LANGUAGES });
    const part = readPart(files, { kind: "container", type: "links", id });
    const sheets = openSheets(part);

    expect(sheets.map(sheet => [sheet.id === VALUE_SHEET ? "value" : sheet.language, sheet.value !== undefined])).toEqual([["value", true], ["en", true], ["pt", true], ["es", true]]);
    expect(sheets[0].text).toBe(format(part.value));
    expect(closeSheets(part, sheets)).toEqual(part);
    expect(sameProject(writePart(files, { kind: "container", type: "links", id }, closeSheets(part, sheets)), files)).toBe(true);
  });

  it("opens on the options of a part, or on what it shows in the language being read", () => {
    const { files, id } = addContainer(blank(), { type: "links", title: "Sites", languages: LANGUAGES });
    const sheets = openSheets(readPart(files, { kind: "container", type: "links", id }));
    const languageOf = (sheetId: string): string | undefined => sheets.find(sheet => sheet.id === sheetId)?.language;

    expect(openingSheet(sheets, "options", "pt")).toBe(VALUE_SHEET);
    expect(languageOf(openingSheet(sheets, "content", "pt"))).toBe("pt");
    // A language the part is not written in opens the first of its files.
    expect(languageOf(openingSheet(sheets, "content", "fr"))).toBe("en");

    // A part with no file has its options alone to open, and says among them what it shows.
    const video = addContainer(blank(), { type: "video", title: "Clip", languages: LANGUAGES });
    const [options] = openSheets(readPart(video.files, { kind: "container", type: "video", id: video.id }));
    expect(openingSheet([options], "content", "en")).toBe(VALUE_SHEET);
    expect([contentField("video"), contentField("audio"), contentField("pdf"), contentField("source-viewer"), contentField("html")]).toEqual(["video", "audio", "pdf", "sourceViewer", "url"]);
    expect([contentField("md"), contentField("links")]).toEqual(["", ""]);
  });

  it("writes the JSON from the form and the form from the JSON, and keeps what cannot be read from being saved", () => {
    const { files, id } = addContainer(blank(), { type: "video", title: "Clip", languages: LANGUAGES });
    const part = readPart(files, { kind: "container", type: "video", id });
    const [sheet] = openSheets(part);

    const typed = withSheetValue(sheet, withValueAt(sheet.value ?? null, ["video", "pathVideo", "en"], "abc"));
    expect(JSON.parse(typed.text).video.pathVideo.en).toBe("abc");

    const written = withSheetText(typed, typed.text.replace('"abc"', '"xyz"'));
    expect(valueAt(written.value, ["video", "pathVideo", "en"])).toBe("xyz");
    expect(canSave([written])).toBe(true);

    const broken = withSheetText(written, "{ not json");
    expect(broken.error).not.toBe("");
    expect(valueAt(broken.value, ["video", "pathVideo", "en"])).toBe("xyz");
    expect(canSave([broken])).toBe(false);
    expect(valueAt(closeSheets(part, [written]).value, ["video", "pathVideo", "en"])).toBe("xyz");
  });

  it("edits a text file as the text it is, a JSON file that cannot be read included", () => {
    const { files, id } = addContainer(blank(), { type: "md", title: "Notes", languages: ["en"] });
    const part = readPart(files, { kind: "container", type: "md", id });
    const text = openSheets(part)[1];
    expect(text).toMatchObject({ language: "en", text: "# Notes\n", error: "" });
    expect(text.value).toBeUndefined();
    expect(withSheetText(text, "anything {").error).toBe("");
    expect(closeSheets(part, [withSheetText(text, "# New")]).documents[0].text).toBe("# New");

    const [broken] = openSheets({ documents: [{ language: "", path: "gitpagedocs/notes.json", text: "{ not json" }] });
    expect(broken.value).toBeUndefined();
  });
});

describe("searching a documentation", () => {
  it("finds containers, menu items, settings and files, whatever the accents or the capitals", () => {
    const { files, id } = addContainer(blank(), { type: "md", title: "Instalação rápida", languages: LANGUAGES });

    const found = searchProject(files, "instalacao RAPIDA", "pt");
    expect(found.map(entry => entry.group)).toEqual(["containers", "menu", "files", "files", "files"]);
    expect(found[0]).toEqual({ group: "containers", ref: { kind: "container", type: "md", id }, title: "Instalação rápida", detail: `md · ${id}`, opens: id });
    expect(found[1]).toMatchObject({ group: "menu", ref: { kind: "menu" }, title: "Instalação rápida", field: "Instalação rápida" });
    expect(searchProject(files, "defaultLanguage", "en")).toEqual([{ group: "settings", ref: { kind: "site" }, title: "defaultLanguage", detail: "en", field: "defaultLanguage" }]);
    expect(searchProject(files, "nothing of the kind", "en")).toEqual([]);
    expect(searchProject(files, "icon.png", "en")).toEqual([{ group: "files", ref: { kind: "file", path: "gitpagedocs/icon.png" }, title: "icon.png", detail: "gitpagedocs/icon.png", file: "gitpagedocs/icon.png", isBinary: true }]);
    expect(searchProject(files, "", "en").length).toBeGreaterThan(found.length);
  });
});

describe("undoing and redoing", () => {
  it("goes back and forth one step at a time and forgets what was undone once something new is done", () => {
    const history = commit(commit(startHistory("a"), "b"), "c");
    expect(undo(history).present).toBe("b");
    expect(redo(undo(history)).present).toBe("c");
    expect(commit(undo(history), "d").future).toEqual([]);
    expect(undo(startHistory("a")).present).toBe("a");
    expect(redo(history)).toBe(history);
    expect(commit(history, "c")).toBe(history);
  });

  it("keeps a limited number of steps", () => {
    let history = startHistory(0);
    for (let step = 1; step <= HISTORY_LIMIT + 5; step++) history = commit(history, step);
    expect(history.past).toHaveLength(HISTORY_LIMIT);
    expect(history.past[0]).toBe(5);
  });
});

describe("keyboard shortcuts", () => {
  const key = (name: string, modifiers: Partial<Keystroke> = {}): Keystroke => ({ key: name, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...modifiers });

  it.each([
    ["z", { ctrlKey: true }, "undo"],
    ["Z", { metaKey: true, shiftKey: true }, "redo"],
    ["y", { ctrlKey: true }, "redo"],
    ["s", { ctrlKey: true }, "save"],
    ["o", { metaKey: true }, "import"],
    ["e", { ctrlKey: true }, "export"],
    ["/", {}, "search"],
    ["z", {}, null],
    ["s", { ctrlKey: true, altKey: true }, null],
  ] as const)("reads %s with %o as %s", (name, modifiers, command) => {
    expect(commandOf(key(name, modifiers), false)).toBe(command);
  });

  it("leaves undoing and the slash to a field that is being typed in, and still saves", () => {
    expect(commandOf(key("z", { ctrlKey: true }), true)).toBeNull();
    expect(commandOf(key("/"), true)).toBeNull();
    expect(commandOf(key("s", { ctrlKey: true }), true)).toBe("save");
  });
});

describe("the form of a part", () => {
  const items: JsonObject[] = [{ id: 3, en: { title: "One", pathClick: "a.md" }, submenus: [] }, { id: 7, en: { title: "Two", pathClick: "" } }];
  const menu: JsonObject = { items };

  it("changes one value and leaves the rest as it was", () => {
    const next = withValueAt(menu, ["items", 1, "en", "title"], "Second");
    expect(valueAt(next, ["items", 1, "en", "title"])).toBe("Second");
    expect(valueAt(next, ["items", 0])).toBe(items[0]);
    expect(valueAt(menu, ["items", 5, "en"])).toBeUndefined();
    expect(withoutValueAt(menu, ["items", 0])).toEqual({ items: [items[1]] });
    expect(withoutValueAt(menu, ["items", 1, "en", "pathClick"])).toEqual({ items: [items[0], { id: 7, en: { title: "Two" } }] });
    expect(withMovedItem(menu, ["items"], { from: 1, to: 0 })).toEqual({ items: [items[1], items[0]] });
    expect(withMovedItem(menu, ["items"], { from: 0, to: 2 })).toEqual(menu);
  });

  it("starts a new item shaped like the last one, with an id of its own", () => {
    expect(blankLike(items[0])).toEqual({ id: 0, en: { title: "", pathClick: "" }, submenus: [] });
    expect(valueAt(withNewItem(menu, ["items"]), ["items", 2])).toEqual({ id: 8, en: { title: "", pathClick: "" } });
    expect(withNewItem({ items: [] }, ["items"], { id: 0, en: { title: "" } })).toEqual({ items: [{ id: 1, en: { title: "" } }] });
    expect(withNewItem({ tags: ["h1"] }, ["tags"])).toEqual({ tags: ["h1", ""] });
    expect(withNewItem(menu, ["items"], { id: 0, pt: { title: "" } })).toEqual({ items: [...items, { id: 8, pt: { title: "" } }] });
  });

  it("names an item by its title in the language of the user", () => {
    expect(labelOf({ id: 1, pt: { title: "Início" }, en: { title: "Home" } }, "pt")).toBe("Início");
    expect(labelOf({ title: { en: "Guide" } }, "es")).toBe("Guide");
    expect(labelOf({ id: "intro", type: "md", routeId: 2 }, "en")).toBe("intro");
    expect(labelOf("h2", "en")).toBe("h2");
    expect(isLocalizedText({ en: "a", pt: "b" }, LANGUAGES)).toBe(true);
    expect(isLocalizedText({ en: "a", min: "b" }, LANGUAGES)).toBe(false);
    expect(isLocalizedText({}, LANGUAGES)).toBe(false);
  });
});

describe("the texts of the studio", () => {
  it("says everything in English, Portuguese and Spanish, every problem included", () => {
    const english = getStudioTexts("en");
    for (const language of ["pt", "es"]) {
      const texts = getStudioTexts(language);
      expect(Object.keys(texts).sort(), language).toEqual(Object.keys(english).sort());
      expect(Object.keys(texts.problems).sort(), language).toEqual([...PROBLEM_NAMES].sort());
      expect(Object.keys(texts.types).sort(), language).toEqual([...ADDABLE_TYPES].sort());
      expect(texts.save, language).not.toBe("");
    }
    expect(getStudioTexts("fr")).toBe(english);
  });
});
