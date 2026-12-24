import { describe, expect, it } from "vitest";
import { guideEntries, guideTags, withGuideEntry, withGuideTag } from "@/page-slices/create-docs/model/in-place/page-guide";
import { readPart } from "@/page-slices/create-docs/model/parts";
import type { JsonObject, Project } from "@/page-slices/create-docs/model/project";
import { VERSION_FOLDER, official, versionOf, withVersion } from "./create-docs-fixtures";

const TEXT = { type: "md", id: 1 } as const;
const PAGE = { container: TEXT } as const;
const EN = "# Start\n\nText with `<h5>` in it.\n\n## Install\n\n| a |\n| - |\n| b |\n\n## Use\n";
const PT = "# Início\n\n## Instalar\n\n## Usar\n";
const docs = (options: JsonObject = {}, pt = PT): Project => ({
  ...withVersion(official(), (config) => {
    config.routesMd = [{ id: 1, title: { en: "Old" }, path: { en: `${VERSION_FOLDER}en/md/old.md`, pt: `${VERSION_FOLDER}pt/md/old.md` }, ...options }];
  }),
  [`${VERSION_FOLDER}en/md/old.md`]: EN,
  [`${VERSION_FOLDER}pt/md/old.md`]: pt,
});
const optionsOf = (files: Project): JsonObject => readPart(files, { kind: "container", ...TEXT }).value as JsonObject;

describe("the tags a guide takes", () => {
  it("are the headings unless the page says others, each with how many the text has", () => {
    const tags = guideTags(docs(), PAGE, "en");
    expect(tags.slice(0, 6)).toEqual([
      { tag: "h1", count: 1, isTaken: true }, { tag: "h2", count: 2, isTaken: true }, { tag: "h3", count: 0, isTaken: true },
      { tag: "h4", count: 0, isTaken: true }, { tag: "h5", count: 0, isTaken: true }, { tag: "h6", count: 0, isTaken: true },
    ]);
    expect(tags).toContainEqual({ tag: "table", count: 1, isTaken: false });
    expect(tags).not.toContainEqual(expect.objectContaining({ tag: "li" }));
  });

  it("are taken and left out one by one", () => {
    const without = withGuideTag(docs(), PAGE, { tag: "h1", isTaken: false });
    expect(optionsOf(without).routeGuideTags).toEqual(["h2", "h3", "h4", "h5", "h6"]);
    const withTable = withGuideTag(without, PAGE, { tag: "table", isTaken: true });
    expect(optionsOf(withTable).routeGuideTags).toEqual(["h2", "h3", "h4", "h5", "h6", "table"]);
    expect(guideTags(withTable, PAGE, "en")).toContainEqual({ tag: "table", count: 1, isTaken: true });
  });

  it("are not written once they are the usual ones again", () => {
    expect(optionsOf(withGuideTag(withGuideTag(docs(), PAGE, { tag: "h1", isTaken: false }), PAGE, { tag: "h1", isTaken: true }))).not.toHaveProperty("routeGuideTags");
  });
});

describe("the tags every page takes", () => {
  const withTags = (tags: string[]): Project => withVersion(docs(), (config) => {
    config.routeDefaults = { routeGuideTags: tags };
  });
  const taken = (files: Project, page: Parameters<typeof guideTags>[1] = PAGE): string[] =>
    guideTags(files, page, "en").filter(({ isTaken }) => isTaken).map(({ tag }) => tag);

  it("are the ones the version says, until a page says its own", () => {
    expect(taken(withTags(["h2"]))).toEqual(["h2"]);
    const own = withGuideTag(withTags(["h2"]), PAGE, { tag: "h1", isTaken: true });
    expect(taken(own)).toEqual(["h1", "h2"]);
    expect(versionOf(own).routeDefaults).toEqual({ routeGuideTags: ["h2"] });
  });

  it("are written on the page even when they are the usual ones, where the version says others", () => {
    let files = withTags(["h1", "h2", "h3", "h4", "h5"]);
    files = withGuideTag(files, PAGE, { tag: "h6", isTaken: true });
    expect(taken(files)).toEqual(["h1", "h2", "h3", "h4", "h5", "h6"]);
  });

  it("are said once for all of them, in the place of what each said", () => {
    const own = withGuideTag(docs(), PAGE, { tag: "h1", isTaken: false });
    const all = withGuideTag(own, PAGE, { tag: "h2", isTaken: false, reach: "site" });
    expect(versionOf(all).routeDefaults).toEqual({ routeGuideTags: ["h3", "h4", "h5", "h6"] });
    expect(optionsOf(all)).not.toHaveProperty("routeGuideTags");
  });

  it("are the ones of the container that shows the page, and changed there", () => {
    const files = withVersion(docs(), (config) => {
      config.routesMd = [...(config.routesMd as JsonObject[]), { id: 2, title: { en: "All" }, routeGuideTags: ["h2"], pagination: { items: [{ routeId: 1 }] } }];
    });
    const within = { ...PAGE, owner: { type: "md", id: 2 } } as const;
    expect(taken(files, within)).toEqual(["h2"]);
    const next = withGuideTag(files, within, { tag: "h1", isTaken: true });
    expect(taken(next, within)).toEqual(["h1", "h2"]);
    expect(optionsOf(next)).not.toHaveProperty("routeGuideTags");
  });
});

describe("the entries of a guide", () => {
  it("are every one its tags find, kept or left out", () => {
    expect(guideEntries(docs(), PAGE, "en")).toEqual([
      { id: "start", text: "Start", level: 1, isKept: true }, { id: "install", text: "Install", level: 2, isKept: true }, { id: "use", text: "Use", level: 2, isKept: true },
    ]);
  });

  it("are left out in every language written alike", () => {
    const next = withGuideEntry(docs(), PAGE, { language: "en", id: "install", isKept: false });
    expect(guideEntries(next, PAGE, "en").map(({ isKept }) => isKept)).toEqual([true, false, true]);
    expect(guideEntries(next, PAGE, "pt").map(({ isKept }) => isKept)).toEqual([true, false, true]);
  });

  it("stay as they are in a language written otherwise", () => {
    const next = withGuideEntry(docs({}, "# Só um\n"), PAGE, { language: "en", id: "install", isKept: false });
    expect(guideEntries(next, PAGE, "pt")).toEqual([{ id: "só-um", text: "Só um", level: 1, isKept: true }]);
  });

  it("are not written once all of them are back", () => {
    const next = withGuideEntry(withGuideEntry(docs(), PAGE, { language: "en", id: "use", isKept: false }), PAGE, { language: "en", id: "use", isKept: true });
    expect(optionsOf(next)).not.toHaveProperty("routeGuideSpecificBrand");
  });

  it("are never all left out: a guide with none is a guide that is hidden", () => {
    let files = docs();
    for (const id of ["start", "install", "use"]) files = withGuideEntry(files, PAGE, { language: "en", id, isKept: false });
    expect(guideEntries(files, PAGE, "en").filter(({ isKept }) => isKept).map(({ id }) => id)).toEqual(["use"]);
  });
});
