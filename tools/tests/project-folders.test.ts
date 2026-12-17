import { describe, expect, it, vi } from "vitest";
import { ConfigModuleError } from "../src/config-format/parse-config-module";
import {
  PROJECT_FILE_NAMES,
  isRepositoryFolder,
  locateProjectFolders,
  parseProjectFile,
  resolveProjectPath,
  settlePathStyle,
} from "../src/config-format/project-folders";

const CUSTOM = { docsDir: "docs", layoutsDir: "layouts" };

/** A repository described by its files; every other path does not exist. */
const reader = (files: Record<string, string>) => vi.fn(async (path: string) => files[path] ?? null);

describe("parseProjectFile", () => {
  it.each([
    ["gitpagedocsconfig.json", '{ "gitpagedocs": "docs", "gitpagelayouts": "layouts" }'],
    ["gitpagedocsconfig.xml", "<gitpagedocsconfig><gitpagedocs>docs</gitpagedocs><gitpagelayouts> layouts </gitpagelayouts></gitpagedocsconfig>"],
    ["gitpagedocsconfig.js", 'export default { gitpagedocs: "docs", gitpagelayouts: "layouts" };'],
    ["gitpagedocsconfig.ts", 'const config = { gitpagedocs: "docs", gitpagelayouts: "layouts" };\nexport default config;'],
  ])("reads the folders of %s", (fileName, text) => {
    expect(parseProjectFile(text, fileName)).toEqual(CUSTOM);
  });

  it("keeps the standard docs folder and leaves the layouts folder out when they are not named", () => {
    expect(parseProjectFile('{ "gitpagelayouts": "layouts" }', "gitpagedocsconfig.json")).toEqual({ docsDir: "gitpagedocs", layoutsDir: "layouts" });
    expect(parseProjectFile('{ "gitpagedocs": "site/docs" }', "gitpagedocsconfig.json")).toEqual({ docsDir: "site/docs" });
  });

  it("accepts a folder written with a leading ./ or with slashes around it", () => {
    expect(parseProjectFile('{ "gitpagedocs": "./docs/", "gitpagelayouts": "/layouts" }', "gitpagedocsconfig.json")).toEqual(CUSTOM);
  });

  it.each([
    ["a folder outside the repository", '{ "gitpagedocs": "../other" }', /gitpagedocs.*folder inside the repository/],
    ["a web address", '{ "gitpagedocs": "https://example.com/docs" }', /gitpagedocs.*folder inside the repository/],
    ["a value that is not text", '{ "gitpagedocs": 3 }', /gitpagedocs.*folder inside the repository/],
    ["an empty folder", '{ "gitpagedocs": "" }', /gitpagedocs.*folder inside the repository/],
    ["no known key", '{ "docs": "docs" }', /"gitpagedocs" or "gitpagelayouts"/],
    ["a list", "[]", /"gitpagedocs" or "gitpagelayouts"/],
    ["broken JSON", '{ "gitpagedocs" docs }', /./],
  ])("refuses %s", (_case, text, message) => {
    expect(() => parseProjectFile(text, "gitpagedocsconfig.json")).toThrow(ConfigModuleError);
    expect(() => parseProjectFile(text, "gitpagedocsconfig.json")).toThrow(message);
  });
});

describe("a layouts folder that cannot be used", () => {
  it("is reported without losing the docs folder", () => {
    expect(parseProjectFile('{ "gitpagedocs": "docs", "gitpagelayouts": "../layouts" }', "gitpagedocsconfig.json")).toEqual({
      docsDir: "docs",
      layoutsIssue: { file: "gitpagedocsconfig.json", message: expect.stringMatching(/gitpagelayouts.*folder inside the repository/) },
    });
  });
});

describe("settlePathStyle", () => {
  const NESTED = { docsDir: "gitpagedocs/docs" };
  const config = { versionControl: { versions: [{ path: "gitpagedocs/docs/versions/1/config.json" }] } };

  it("keeps the rule of the standard folder when the files are where the generator writes them", async () => {
    const folders = await settlePathStyle(NESTED, config, reader({ "gitpagedocs/docs/docs/versions/1/config.json": "{}" }));
    expect(resolveProjectPath("gitpagedocs/docs/versions/1/config.json", folders)).toBe("gitpagedocs/docs/docs/versions/1/config.json");
  });

  it("reads the paths as they are when that is where the files are, and still finds the configuration", async () => {
    const folders = await settlePathStyle(NESTED, config, reader({ "gitpagedocs/docs/versions/1/config.json": "{}" }));
    expect(resolveProjectPath("gitpagedocs/docs/versions/1/config.json", folders)).toBe("gitpagedocs/docs/versions/1/config.json");
    expect(resolveProjectPath("gitpagedocs/config.json", folders)).toBe("gitpagedocs/docs/config.json");
  });

  it("asks for nothing when a path can only mean one thing", async () => {
    const read = reader({});
    expect(await settlePathStyle(CUSTOM, config, read)).toBe(CUSTOM);
    expect(await settlePathStyle(NESTED, { site: { name: "x" } }, read)).toBe(NESTED);
    expect(read).not.toHaveBeenCalled();
  });
});

describe("isRepositoryFolder", () => {
  it("accepts relative folders only", () => {
    for (const folder of ["docs", "gitpagedocs", "a/b/c", "my-docs_2", ".docs"]) expect(isRepositoryFolder(folder)).toBe(true);
    for (const folder of ["", " ", ".", "..", "../x", "a/../b", "/abs", "a//b", "a/", "C:/x", String.raw`a\b`, "https://x", "a b", 3, null]) expect(isRepositoryFolder(folder)).toBe(false);
  });
});

describe("resolveProjectPath", () => {
  it("puts the docs folder where a path names the standard one", () => {
    expect(resolveProjectPath("gitpagedocs/langs/en.json", CUSTOM)).toBe("docs/langs/en.json");
    expect(resolveProjectPath("/gitpagedocs/icon.svg", CUSTOM)).toBe("docs/icon.svg");
    expect(resolveProjectPath("./gitpagedocs/icon.svg", CUSTOM)).toBe("docs/icon.svg");
  });

  it("leaves every other path as it was written", () => {
    for (const path of ["docs/langs/en.json", "src/gitpagedocs/a.md", "gitpagedocs-old/a.md", "https://example.com/gitpagedocs/a.md"]) {
      expect(resolveProjectPath(path, CUSTOM)).toBe(path);
    }
  });
});

describe("locateProjectFolders", () => {
  it("uses the standard folders when the repository has no project file", async () => {
    const readText = reader({});
    expect(await locateProjectFolders(readText)).toEqual({ folders: { docsDir: "gitpagedocs" } });
    expect(readText.mock.calls.map(([path]) => path)).toEqual([...PROJECT_FILE_NAMES]);
  });

  it("reads the folders from the first project file, in the documented order", async () => {
    const readText = reader({
      "gitpagedocsconfig.ts": 'export default { gitpagedocs: "from-ts" }',
      "gitpagedocsconfig.xml": "<c><gitpagedocs>from-xml</gitpagedocs></c>",
    });
    expect(await locateProjectFolders(readText)).toEqual({ file: "gitpagedocsconfig.xml", folders: { docsDir: "from-xml" } });
  });

  it("says why a project file cannot be used instead of falling back", async () => {
    const located = await locateProjectFolders(reader({ "gitpagedocsconfig.json": '{ "gitpagedocs": "../x" }' }));
    expect(located).toEqual({ issue: expect.stringMatching(/^gitpagedocsconfig\.json: .*folder inside the repository/) });
  });
});
