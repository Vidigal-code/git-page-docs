import { describe, expect, it } from "vitest";
import { containerText, fieldSaying, withContainerText, withFieldText } from "@/page-slices/create-docs/model/in-place/page-texts";
import { format, type JsonObject, type JsonValue, type Project } from "@/page-slices/create-docs/model/project";
import { VERSION_FOLDER, official, withVersion } from "./create-docs-fixtures";

const COVER = { type: "home", id: 3 } as const;
const path = `${VERSION_FOLDER}en/home/cover.json`;
const cover = (document: JsonValue): Project => ({
  ...withVersion(official(), (config) => {
    config.routesHome = [{ id: 3, title: { en: "Cover" }, path: { en: path } }];
  }),
  [path]: format(document),
});
const DOCUMENT: JsonObject = {
  title: "Hello",
  align: "start",
  introduction: "One  tool\nfor all.",
  actions: [{ label: "Start", icon: "start", url: "Start" }],
  sections: [{ type: "text", title: "Hello", text: "First line.\n\nSecond line." }, { title: "Start" }],
};
const write = (said: string, text: string): JsonValue => {
  const files = cover(DOCUMENT);
  const field = fieldSaying(files, COVER, { language: "en", said });
  if (!field) throw new Error("not found");
  return JSON.parse(String(withFieldText(files, COVER, { ...field, text })[path])) as JsonValue;
};

describe("the texts of a file that is not a document", () => {
  it("are found by what the page says, whatever its spaces", () => {
    expect(fieldSaying(cover(DOCUMENT), COVER, { language: "en", said: "One tool for all." })).toEqual({ path, field: ["introduction"], isOptional: true });
    expect(write("One tool for all.", "Another")).toMatchObject({ introduction: "Another" });
  });

  it("are not guessed at when several say the same", () => {
    expect(fieldSaying(cover(DOCUMENT), COVER, { language: "en", said: "Hello" })).toBeUndefined();
  });

  it("are never an address, an icon or a choice", () => {
    expect(fieldSaying(cover({ ...DOCUMENT, sections: [] }), COVER, { language: "en", said: "Start" })).toEqual({ path, field: ["actions", 0, "label"], isOptional: false });
    expect(fieldSaying(cover(DOCUMENT), COVER, { language: "en", said: "start" })).toBeUndefined();
  });

  it("are one paragraph of the ones a field draws", () => {
    expect(write("Second line.", "Another line.")).toMatchObject({ sections: [{ text: "First line.\n\nAnother line." }, {}] });
  });

  it("are looked for in the card that was pressed alone", () => {
    const cards = { items: [{ title: "Same" }, { title: "Same" }] };
    expect(fieldSaying(cover(cards), COVER, { language: "en", said: "Same", within: ["items", 1] })).toEqual({ path, field: ["items", 1, "title"], isOptional: false });
  });

  it("are not found in a language with no file, nor in what the page says of its own", () => {
    expect(fieldSaying(cover(DOCUMENT), COVER, { language: "pt", said: "Hello" })).toBeUndefined();
    expect(fieldSaying(cover(DOCUMENT), COVER, { language: "en", said: "Next page" })).toBeUndefined();
  });
});

describe("the text of a document", () => {
  const TEXT = { type: "md", id: 1 } as const;

  it("is the file of the language being read, and is written back to it", () => {
    expect(containerText(official(), TEXT, "en")).toBe("# Old");
    expect(containerText(official(), TEXT, "pt")).toBe("");
    expect(containerText(official(), TEXT, "fr")).toBeUndefined();
    expect(withContainerText(official(), TEXT, { language: "en", text: "# New" })[`${VERSION_FOLDER}en/md/old.md`]).toBe("# New");
  });

  it("is refused when its container is gone", () => {
    expect(() => withContainerText(official(), { type: "md", id: 9 }, { language: "en", text: "# New" })).toThrow();
  });
});
