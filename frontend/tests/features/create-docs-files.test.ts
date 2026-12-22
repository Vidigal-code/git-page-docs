import { describe, expect, it } from "vitest";
import { addContainer } from "@/page-slices/create-docs/model/containers";
import { mergeFiles, removeFile, renameFile } from "@/page-slices/create-docs/model/files";
import { valueAt, withValueAt } from "@/page-slices/create-docs/model/form";
import { readPart, writePart } from "@/page-slices/create-docs/model/parts";
import { blankProject, format, readConfig, root, sameProject, versionPath, type JsonObject, type Project } from "@/page-slices/create-docs/model/project";

const LANGUAGES = ["en", "pt", "es"];
const VERSION = "gitpagedocs/docs/versions/0.0.1/";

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

describe("the files a container shows in each language", () => {
  /** A text brought in with one language only, as an imported Markdown file is. */
  const imported = (): Project => mergeFiles(blank(), { "guide.md": "# Guide" }, "en");
  const ref = { kind: "container", type: "md", id: 1 } as const;

  it("offers a text for every language of the documentation, the ones it has no file for yet included", () => {
    const files = imported();
    const part = readPart(files, ref);

    expect(part.documents).toEqual([
      { language: "en", path: `${VERSION}en/md/guide.md`, text: "# Guide" },
      { language: "pt", path: `${VERSION}pt/md/guide.md`, text: "" },
      { language: "es", path: `${VERSION}es/md/guide.md`, text: "" },
    ]);
    // Saving with nothing written for them leaves the documentation as it was.
    expect(sameProject(writePart(files, ref, part), files)).toBe(true);
  });

  it("creates the file of a language once something is written for it, and the container says where it is", () => {
    const files = imported();
    const part = readPart(files, ref);
    const documents = part.documents.map(document => (document.language === "pt" ? { ...document, text: "# Guia" } : document));

    const saved = writePart(files, ref, { ...part, documents });

    expect(saved[`${VERSION}pt/md/guide.md`]).toBe("# Guia");
    expect(valueAt(readPart(saved, ref).value, ["path"])).toEqual({ en: `${VERSION}en/md/guide.md`, pt: `${VERSION}pt/md/guide.md` });
    expect(saved[`${VERSION}es/md/guide.md`]).toBeUndefined();
    expect(readPart(saved, ref).documents.find(document => document.language === "pt")?.text).toBe("# Guia");
  });

  it("does not take the file of another container for the one a language lacks", () => {
    const taken = { ...imported(), [`${VERSION}pt/md/guide.md`]: "# Another" };

    const proposed = readPart(taken, ref).documents.find(document => document.language === "pt");

    expect(proposed).toEqual({ language: "pt", path: `${VERSION}pt/md/1-guide.md`, text: "" });
  });

  it("moves the file when the container is told another path, and the menu item that opened it follows", () => {
    const { files, id } = addContainer(blank(), { type: "md", title: "Notes", languages: LANGUAGES });
    const notes = { kind: "container", type: "md", id } as const;
    const part = readPart(files, notes);
    const before = `${VERSION}pt/md/notes.md`;
    const after = `${VERSION}pt/md/notas.md`;

    const saved = writePart(files, notes, { ...part, value: withValueAt(part.value ?? null, ["path", "pt"], after) });

    expect(saved[after]).toBe("# Notes\n");
    expect(saved[before]).toBeUndefined();
    const [item] = versionOf(saved).menusHeaderMd as JsonObject[];
    expect(item.pt).toEqual({ title: "Notes", pathClick: after });
    expect(item.en).toEqual({ title: "Notes", pathClick: `${VERSION}en/md/notes.md` });
  });

  it("leaves a file where it is when another container still shows it, or when the new path is a file that exists", () => {
    const first = addContainer(blank(), { type: "md", title: "One", languages: ["en"] });
    const second = addContainer(first.files, { type: "md", title: "Two", languages: ["en"] });
    const one = `${VERSION}en/md/one.md`;
    const two = `${VERSION}en/md/two.md`;
    const firstRef = { kind: "container", type: "md", id: first.id } as const;
    const part = readPart(second.files, firstRef);

    const shared = writePart(second.files, firstRef, { ...part, value: withValueAt(part.value ?? null, ["path", "en"], two) });

    // The first container shows the file of the second now; neither file is written over or lost.
    expect(shared[two]).toBe("# Two\n");
    expect(shared[one]).toBe("# One\n");
  });
});

describe("the files of a documentation", () => {
  it("removes a file, and refuses to remove a configuration the documentation cannot do without", () => {
    const { files } = addContainer(blank(), { type: "md", title: "Notes", languages: ["en"] });
    const notes = `${VERSION}en/md/notes.md`;

    expect(removeFile(files, notes)[notes]).toBeUndefined();
    expect(removeFile(files, "gitpagedocs/icon.png")["gitpagedocs/icon.png"]).toBeUndefined();
    expect(() => removeFile(files, root)).toThrow("cannot do without");
    expect(() => removeFile(files, versionPath(files))).toThrow("cannot do without");
    expect(() => removeFile(files, "gitpagedocs/none.md")).toThrow("no longer exists");
  });

  it("renames a file, and what named it in the configurations names it still", () => {
    const { files, id } = addContainer(blank(), { type: "md", title: "Notes", languages: ["en"] });
    const before = `${VERSION}en/md/notes.md`;
    const after = `${VERSION}en/md/guides/notes.md`;

    const renamed = renameFile(files, before, after);

    expect(renamed[after]).toBe("# Notes\n");
    expect(renamed[before]).toBeUndefined();
    expect(valueAt(readPart(renamed, { kind: "container", type: "md", id }).value, ["path", "en"])).toBe(after);
    expect((versionOf(renamed).menusHeaderMd as JsonObject[])[0].en).toEqual({ title: "Notes", pathClick: after });
    expect(() => renameFile(files, before, "gitpagedocs/icon.png")).toThrow("already exists");
    expect(() => renameFile(files, before, "../outside.md")).toThrow("Invalid file path");
    expect(() => renameFile(files, root, "gitpagedocs/other.json")).toThrow("cannot do without");
    expect(renameFile(files, before, before)).toBe(files);
  });
});
