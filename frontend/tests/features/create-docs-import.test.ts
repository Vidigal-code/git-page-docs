import { describe, expect, it } from "vitest";
import { archive } from "@/page-slices/create-docs/model/archives";
import { isWholeProject, readFiles } from "@/page-slices/create-docs/model/files";
import { PROJECT_FILE } from "@/page-slices/create-docs/model/folders";
import { official } from "./create-docs-fixtures";

type Body = string | Uint8Array;
const bytesOf = (body: Body): Uint8Array => (typeof body === "string" ? new TextEncoder().encode(body) : body);
/** A file as a folder that was picked gives it: under the path it has in that folder. */
const picked = (path: string, body: Body): File => {
  const file = new File([typeof body === "string" ? body : new Uint8Array(body)], path.slice(path.lastIndexOf("/") + 1));
  Object.defineProperty(file, "webkitRelativePath", { value: path });
  return file;
};
const zipped = (entries: Record<string, Body>, name = "repository.zip"): File =>
  new File([archive(Object.fromEntries(Object.entries(entries).map(([path, body]) => [path, bytesOf(body)])), "zip")], name);

/** A repository as its host hands it over: in a folder of its own, with what is hidden, its code and what a Mac adds to an archive. */
const repository = (): Record<string, Body> => ({
  "repo-main/.gitignore": "node_modules",
  "repo-main/.github/workflows/ci.yml": "on: push",
  "repo-main/README.md": "# Repository",
  "repo-main/src/index.ts": "export {};",
  "__MACOSX/repo-main/._README.md": "x",
  ...Object.fromEntries(Object.entries(official()).map(([path, body]) => [`repo-main/${path}`, body])),
});

describe("a repository brought in whole", () => {
  it("gives the studio its documentation alone, from an archive", async () => {
    const files = await readFiles([zipped(repository())]);
    expect(isWholeProject(files)).toBe(true);
    expect(files).toEqual(official());
  });

  it("gives the studio its documentation alone, from its folder", async () => {
    const files = await readFiles(Object.entries(repository()).map(([path, body]) => picked(path, body)));
    expect(files).toEqual(official());
  });

  it("keeps the layouts and the file that names the folders, under the names the studio reads them by", async () => {
    const named: Record<string, Body> = {
      "site/gitpagedocsconfig.json": JSON.stringify({ gitpagedocs: "docs", gitpagelayouts: "themes" }),
      "site/themes/config.json": "{}",
      "site/package.json": "{}",
      ...Object.fromEntries(Object.entries(official()).map(([path, body]) => [`site/${path.replace(/^gitpagedocs\//, "docs/")}`, body])),
    };
    const files = await readFiles([zipped(named)]);
    expect(Object.keys(files).sort()).toEqual([...Object.keys(official()), "gitpagelayouts/config.json", PROJECT_FILE].sort());
  });

  it("counts against the limits only what it keeps", async () => {
    const code = Object.fromEntries(Array.from({ length: 2001 }, (_, index) => [`repo-main/src/file-${index}.ts`, ""]));
    expect(await readFiles([zipped({ ...repository(), ...code })])).toEqual(official());
  });
});

describe("files that are no documentation", () => {
  it("come in without the hidden ones among them", async () => {
    const files = await readFiles([picked("notes/a.md", "# A"), picked("notes/.obsidian/app.json", "{}"), picked("notes/.DS_Store", "x")]);
    expect(files).toEqual({ "notes/a.md": "# A" });
  });

  it("are refused over the limits of an import, and when one is given twice", async () => {
    const many = Array.from({ length: 2001 }, (_, index) => picked(`notes/${index}.md`, ""));
    await expect(readFiles(many)).rejects.toMatchObject({ problem: "importLimit" });
    await expect(readFiles([picked("a.md", "1"), zipped({ "a.md": "2" })])).rejects.toMatchObject({ problem: "duplicateFile" });
  });
});

describe("an archive the studio cannot open", () => {
  it("is refused, and not kept as a file beside the pages", async () => {
    for (const name of ["docs.rar", "docs.7z", "DOCS.RAR"]) {
      await expect(readFiles([new File([new Uint8Array([82, 97, 114, 33])], name)])).rejects.toMatchObject({ problem: "unreadableArchive", detail: name });
    }
  });
});

const MEBIBYTE = 1024 * 1024;

/** An archive that says it weighs so much, as a file of that weight would. */
function weighing(megabytes: number, name = "repository.zip"): File {
  const file = new File([archive({ "notes/guide.md": new TextEncoder().encode("# Guide") }, "zip")], name);
  Object.defineProperty(file, "size", { value: megabytes * MEBIBYTE });
  return file;
}

describe("an archive that is too large to be opened", () => {
  it("is refused by its name, with the most an archive weighs, before anything of it is read", async () => {
    const large = weighing(257, "everything.zip");
    let wasRead = false;
    large.arrayBuffer = () => {
      wasRead = true;
      return Promise.resolve(new ArrayBuffer(0));
    };

    await expect(readFiles([large])).rejects.toMatchObject({ problem: "archiveLimit", detail: "everything.zip", values: { megabytes: 256 } });
    expect(wasRead).toBe(false);
  });

  it("is opened up to that weight, whatever it holds besides what is kept", async () => {
    await expect(readFiles([weighing(256)])).resolves.toEqual({ "notes/guide.md": "# Guide" });
  });
});
