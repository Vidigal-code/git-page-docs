import { describe, expect, it } from "vitest";
import { countCards, withCardChange } from "@/page-slices/create-docs/model/cards";
import { StudioError, type JsonObject, type Project } from "@/page-slices/create-docs/model/project";
import { VERSION_FOLDER, official, versionOf, withVersion } from "./create-docs-fixtures";

const REF = { kind: "container", type: "links", id: 2 } as const;
const DOCS = { title: "Docs", url: "https://example.test/docs" };
const CODE = { title: "Code", url: "https://example.test/code", target: "newTab" };
const CHAT = { title: "Chat", url: "https://example.test/chat" };
/** The same cards as another language says them. */
const DOCS_PT = { ...DOCS, title: "Documentos" };
const CODE_PT = { ...CODE, title: "Código" };
const CHAT_PT = { ...CHAT, title: "Conversa" };

const fileOf = (language: string, name = "useful.json"): string => `${VERSION_FOLDER}${language}/links/${name}`;
const listOf = (...items: JsonObject[]): JsonObject => ({ title: "Useful", columns: 2, items });

/** A documentation with one links container, whose list each language writes in a file of its own: a value is written as JSON, a text as it is. */
function withLinks(lists: Readonly<Record<string, JsonObject | string>>, name?: string): Project {
  const languages = Object.keys(lists);
  const project = withVersion(official(), (config) => {
    config.routesLinks = [{ id: 2, title: { en: "Useful" }, path: Object.fromEntries(languages.map(language => [language, fileOf(language, name)])) }];
  });
  const files = languages.map((language): [string, string] => {
    const list = lists[language];
    return [fileOf(language, name), typeof list === "string" ? list : JSON.stringify(list)];
  });
  return { ...project, ...Object.fromEntries(files) };
}

const readList = (files: Project, language: string): JsonObject => JSON.parse(String(files[fileOf(language)])) as JsonObject;
const titlesOf = (files: Project, language: string): unknown[] => (readList(files, language).items as JsonObject[]).map(item => item.title);

describe("the cards a container lists, changed one at a time", () => {
  it("are counted where the language being read writes its list as JSON, which is where they can be changed", () => {
    const files = withLinks({ en: listOf(DOCS, CODE), pt: "not a list" });

    expect(countCards(files, REF, "en")).toBe(2);
    expect(countCards(files, REF, "pt")).toBeUndefined();
    // A language of the documentation the container has no file for lists nothing yet.
    expect(countCards(files, REF, "es")).toBeUndefined();
    // A container the documentation no longer has is asked about while its cards are still drawn.
    expect(countCards(files, { type: "links", id: 99 }, "en")).toBeUndefined();
    expect(countCards(withLinks({ en: listOf() }), REF, "en")).toBe(0);
  });

  it.each([
    ["a list written in another format", withLinks({ en: "export default { items: [] };" }, "useful.config.js")],
    ["a file with no list of cards", withLinks({ en: { title: "Useful" } })],
    ["a list that is not an object", withLinks({ en: "[]" })],
  ])("cannot be changed in %s", (_, files) => {
    expect(countCards(files, REF, "en")).toBeUndefined();
    expect(() => withCardChange(files, REF, "en", { kind: "remove", position: 0 })).toThrow(StudioError);
  });

  it("takes a card out of the list, and leaves the rest of the file as it was", () => {
    const next = withCardChange(withLinks({ en: listOf(DOCS, CODE, CHAT) }), REF, "en", { kind: "remove", position: 1 });

    expect(readList(next, "en")).toEqual(listOf(DOCS, CHAT));
  });

  it("takes the same card out of every language that lists it at that place", () => {
    const files = withLinks({ en: listOf(DOCS, CODE, CHAT), pt: listOf(DOCS_PT, CODE_PT, CHAT_PT), es: listOf(CODE, DOCS) });

    const next = withCardChange(files, REF, "pt", { kind: "remove", position: 1 });

    expect(titlesOf(next, "pt")).toEqual(["Documentos", "Conversa"]);
    expect(titlesOf(next, "en")).toEqual(["Docs", "Chat"]);
    // A language that has another card at that place keeps its list: the card is not the same one there.
    expect(titlesOf(next, "es")).toEqual(["Code", "Docs"]);
  });

  it("copies a card right after itself", () => {
    const next = withCardChange(withLinks({ en: listOf(DOCS, CODE), pt: listOf(DOCS_PT, CODE_PT) }), REF, "en", { kind: "copy", position: 0 });

    expect(titlesOf(next, "en")).toEqual(["Docs", "Docs", "Code"]);
    expect(titlesOf(next, "pt")).toEqual(["Documentos", "Documentos", "Código"]);
  });

  it("moves a card to another place of the list", () => {
    const next = withCardChange(withLinks({ en: listOf(DOCS, CODE, CHAT), pt: listOf(DOCS_PT, CODE_PT) }), REF, "en", { kind: "move", position: 0, to: 2 });

    expect(titlesOf(next, "en")).toEqual(["Code", "Chat", "Docs"]);
    // A list too short for that place keeps its order.
    expect(titlesOf(next, "pt")).toEqual(["Documentos", "Código"]);
  });

  it("adds a card at the end of the list of every language", () => {
    const card = { title: "New", url: "" };
    const next = withCardChange(withLinks({ en: listOf(DOCS), pt: listOf(), es: "not a list" }), REF, "en", { kind: "add", card });

    expect(readList(next, "en").items).toEqual([DOCS, card]);
    expect(readList(next, "pt").items).toEqual([card]);
    // A file that is not a list is left for its user to repair.
    expect(next[fileOf("es")]).toBe("not a list");
  });

  it.each([
    ["a card the list has not", { kind: "remove", position: 3 }],
    ["a place before the list", { kind: "copy", position: -1 }],
    ["a place the list has not", { kind: "move", position: 0, to: 2 }],
  ] as const)("refuses %s", (_, change) => {
    expect(() => withCardChange(withLinks({ en: listOf(DOCS, CODE) }), REF, "en", change)).toThrow(StudioError);
  });

  it("changes nothing else of the documentation: the container, its menu and the other files stay", () => {
    const files = withLinks({ en: listOf(DOCS, CODE) });

    const next = withCardChange(files, REF, "en", { kind: "remove", position: 0 });

    expect(versionOf(next)).toEqual(versionOf(files));
    expect(Object.keys(next).sort()).toEqual(Object.keys(files).sort());
    // No file is written for a language the container has none in.
    expect(Object.keys(next).filter(path => path.includes("/links/"))).toEqual([fileOf("en")]);
  });
});
