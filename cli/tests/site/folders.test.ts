import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { UsageError } from "../../src/errors";
import { FoldersDeclaration, STANDARD_FOLDERS, projectFolder } from "../../src/site/folders";
import { readJson, readText, tempFolder, writeFiles } from "../support/temp-folder";

const DECLARATION = "gitpagedocsconfig.json";
const OTHER_NAMES = { docsFolder: "docs", layoutsFolder: "layouts" };

async function project(files: Record<string, string> = {}): Promise<string> {
  const folder = await tempFolder();
  await writeFiles(folder, files);
  return folder;
}

describe("the file that tells the site where the documentation is", () => {
  it("is not written for the standard folders, which the site finds by itself", async () => {
    const folder = await project();

    expect(await new FoldersDeclaration(folder).declare(STANDARD_FOLDERS)).toBeUndefined();

    expect(existsSync(path.join(folder, DECLARATION))).toBe(false);
    expect(await new FoldersDeclaration(folder).read()).toBeUndefined();
  });

  it("names only the folder that is not the standard one", async () => {
    const folder = await project();

    const change = await new FoldersDeclaration(folder).declare({ docsFolder: "docs", layoutsFolder: "gitpagelayouts" });

    expect(change).toEqual({ file: DECLARATION, change: "created" });
    expect(await readJson(folder, DECLARATION)).toEqual({ gitpagedocs: "docs" });
  });

  it("follows the folders when they change, keeping what else the file holds", async () => {
    const folder = await project({ [DECLARATION]: '{ "gitpagedocs": "old", "note": "mine" }' });

    const change = await new FoldersDeclaration(folder).declare(OTHER_NAMES);

    expect(change).toEqual({ file: DECLARATION, change: "updated" });
    expect(await readJson(folder, DECLARATION)).toEqual({ gitpagedocs: "docs", gitpagelayouts: "layouts", note: "mine" });
  });

  it("keeps a layouts folder that was named on purpose, even the standard one", async () => {
    const folder = await project({ [DECLARATION]: '{ "gitpagedocs": "old", "gitpagelayouts": "gitpagelayouts" }' });

    await new FoldersDeclaration(folder).declare({ docsFolder: "docs", layoutsFolder: "gitpagelayouts" });

    expect(await readJson(folder, DECLARATION)).toEqual({ gitpagedocs: "docs", gitpagelayouts: "gitpagelayouts" });
  });

  it("writes nothing when the file already says so", async () => {
    const written = '{ "gitpagedocs": "docs", "gitpagelayouts": "layouts" }';
    const folder = await project({ [DECLARATION]: written });

    expect(await new FoldersDeclaration(folder).declare(OTHER_NAMES)).toBeUndefined();

    expect(await readText(folder, DECLARATION)).toBe(written);
  });

  it.each([
    ["gitpagedocsconfig.xml", "<c><gitpagedocs>docs</gitpagedocs><gitpagelayouts>layouts</gitpagelayouts></c>"],
    ["gitpagedocsconfig.ts", 'export default { gitpagedocs: "docs", gitpagelayouts: "layouts" };'],
  ])("reads the folders from %s", async (file, written) => {
    const folder = await project({ [file]: written });

    expect(await new FoldersDeclaration(folder).read()).toEqual({ file, folders: OTHER_NAMES });
  });

  it("leaves a declaration written as a script to its author, saying where to change it", async () => {
    const written = 'export default { gitpagedocs: "mine" };';
    const folder = await project({ "gitpagedocsconfig.ts": written });

    await expect(new FoldersDeclaration(folder).declare(OTHER_NAMES)).rejects.toThrow("gitpagedocsconfig.ts points the site to mine/ and gitpagelayouts/, not to docs/ and layouts/: change the folders there.");

    expect(await readText(folder, "gitpagedocsconfig.ts")).toBe(written);
    expect(existsSync(path.join(folder, DECLARATION))).toBe(false);
  });

  it("reports a declaration that cannot be used", async () => {
    const outside = await project({ [DECLARATION]: '{ "gitpagedocs": "../x" }' });
    const broken = await project({ [DECLARATION]: "{ not json" });

    await expect(new FoldersDeclaration(outside).read()).rejects.toThrow(/gitpagedocsconfig\.json: .*folder inside the repository/);
    await expect(new FoldersDeclaration(broken).read()).rejects.toThrow("Fix the file and run the command again.");
  });
});

describe("a folder named in an option or in the configuration", () => {
  it("is taken as the folder of the project it names, with forward slashes", async () => {
    const folder = await project();

    expect(projectFolder("docs/site/", folder, "--output")).toBe("docs/site");
    expect(projectFolder("docs\\site", folder, "--output")).toBe("docs/site");
  });

  it("is refused outside the project, naming the option", async () => {
    const folder = await project();

    expect(() => projectFolder("../elsewhere", folder, "--output")).toThrow(UsageError);
    expect(() => projectFolder("../elsewhere", folder, "--output")).toThrow('--output "../elsewhere":');
  });
});
