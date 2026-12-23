import { describe, expect, it } from "vitest";
import { loadMemoryDocsData } from "@/entities/docs/api/load-memory-docs-data";
import { showsAddress } from "@/page-slices/create-docs/model/containers";
import { VALUE_SHEET, openSheets, openingField, openingSheet } from "@/page-slices/create-docs/model/editor";
import { readPart, writePart } from "@/page-slices/create-docs/model/parts";
import type { JsonObject, JsonValue, Project } from "@/page-slices/create-docs/model/project";
import { VERSION_FOLDER, official, versionOf, withVersion } from "./create-docs-fixtures";

const ADDRESS = "https://example.test/guide/";
const MOVED = "https://example.test/console/";
const FILE = `${VERSION_FOLDER}en/html/outside.html`;
const INSIDE = "<p>Inside</p>";
const REF = { kind: "container", type: "html", id: 2 } as const;
const LAYOUTS = { layoutsConfig: { layouts: [] }, themes: {} };

/** A documentation with one HTML container, which has `fields` besides its title, and the menu item that opens it. */
function withHtml(fields: JsonObject, files: Readonly<Project> = {}): Project {
  const project = withVersion(official(), (config) => {
    config.routesHtml = [{ id: 2, title: { en: "Outside", pt: "Fora" }, ...fields }];
    config.menusHeaderHtml = [{ id: 2, en: { title: "Outside", pathClick: "page:2" } }];
  });
  return { ...project, ...files };
}

const routeOf = (files: Project): JsonObject => (versionOf(files).routesHtml as JsonObject[])[0];
const htmlFiles = (files: Project): string[] => Object.keys(files).filter(path => path.endsWith(".html"));

/** What the site reads of the container in English: the text of a file, or nothing for the page of an address. */
async function readBySite(files: Project): Promise<string | undefined> {
  const data = await loadMemoryDocsData({ readFile: path => (typeof files[path] === "string" ? files[path] : null), layouts: LAYOUTS });
  return data?.pages.find(page => page.html?.routeId === REF.id)?.html?.htmlByLanguage.en;
}

describe("an HTML container that shows the page of an address", () => {
  it("has that address as what it shows, with no file offered to be written in its place", () => {
    const part = readPart(withHtml({ url: { en: ADDRESS, pt: ADDRESS } }), REF);

    expect(part.documents).toEqual([]);
    // With no file, what it shows is asked among its options, at the field of the address.
    expect(openingSheet(openSheets(part), "content", "pt")).toBe(VALUE_SHEET);
    expect(openingField(REF, part, { opensOn: "content" })).toBe("url");
    // Its options are opened as those of any other part: whole, or at the field that was asked for.
    expect(openingField(REF, part, {})).toBeUndefined();
    expect(openingField(REF, part, { opensOn: "options", field: "title" })).toBe("title");
  });

  it("shows an address written in one language alone", () => {
    expect(readPart(withHtml({ url: { pt: ADDRESS } }), REF).documents).toEqual([]);
  });

  it("is saved with the address each language is given, and writes no file", () => {
    const files = withHtml({ url: { en: ADDRESS, pt: ADDRESS } });
    const part = readPart(files, REF);

    const written = writePart(files, REF, { ...part, value: { ...(part.value as JsonObject), url: { en: MOVED, pt: ADDRESS, es: MOVED } } });

    expect(routeOf(written).url).toEqual({ en: MOVED, pt: ADDRESS, es: MOVED });
    expect(routeOf(written).path).toBeUndefined();
    expect(htmlFiles(written)).toEqual([]);
    // Once it shows the address it was given, that is still what it opens on.
    expect(readPart(written, REF).documents).toEqual([]);
  });

  it.each<[string, JsonValue | undefined]>([
    ["no address", undefined],
    ["an address of no language", {}],
    ["an address left blank in every language", { en: "", pt: "   " }],
    ["an address that is not a text", { en: 7, pt: null }],
    ["an address that is not written by language", ADDRESS],
  ])("is offered a file to write in each language when it has %s", (_name, url) => {
    const part = readPart(withHtml(url === undefined ? {} : { url }), REF);

    expect(part.documents.map(document => [document.language, document.text])).toEqual([["en", ""], ["pt", ""], ["es", ""]]);
    expect(openingSheet(openSheets(part), "content", "pt")).toBe(part.documents[1].path);
  });

  it("shows its file, which the site reads in place of an address, when it names both", () => {
    const part = readPart(withHtml({ url: { en: ADDRESS }, path: { en: FILE } }, { [FILE]: INSIDE }), REF);

    expect(part.documents.find(document => document.language === "en")).toEqual({ language: "en", path: FILE, text: INSIDE });
    expect(openingSheet(openSheets(part), "content", "en")).toBe(FILE);
    // What it shows is the file: no option is put in front of the others.
    expect(openingField(REF, part, { opensOn: "content" })).toBeUndefined();
    expect(openingField(REF, part, { opensOn: "content", field: "title" })).toBe("title");
  });

  it("leaves a part that is no container at the field that was asked for", () => {
    const menu = readPart(withHtml({ url: { en: ADDRESS } }), { kind: "menu" });

    expect(openingField({ kind: "menu" }, menu, { opensOn: "content", field: "menusHeaderHtml" })).toBe("menusHeaderHtml");
  });
});

describe("what tells a route that shows an address from one that shows a file", () => {
  it.each<[string, JsonObject, boolean]>([
    ["an address and no file", { url: { en: ADDRESS } }, true],
    ["an address and a file", { url: { en: ADDRESS }, path: { en: FILE } }, false],
    ["an address and the files of no language, which the site still reads in its place", { url: { en: ADDRESS }, path: {} }, false],
    ["a file", { path: { en: FILE } }, false],
    ["neither", {}, false],
    ["a blank address", { url: { en: " " } }, false],
  ])("%s", (_name, route, expected) => {
    expect(showsAddress(route)).toBe(expected);
  });

  it("says what the site does: the site reads no file of a container that shows an address, and reads the file of one that names both", async () => {
    const byAddress = withHtml({ url: { en: ADDRESS } });
    const byFile = withHtml({ url: { en: ADDRESS }, path: { en: FILE } }, { [FILE]: INSIDE });

    expect([showsAddress(routeOf(byAddress)), await readBySite(byAddress)]).toEqual([true, ""]);
    expect([showsAddress(routeOf(byFile)), await readBySite(byFile)]).toEqual([false, INSIDE]);
  });
});
