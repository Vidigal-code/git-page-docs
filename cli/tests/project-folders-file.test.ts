import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ProjectFoldersFile } from "../settings/project-folders-file";
import { DEFAULT_PROJECT_STRUCTURE, createDefaultProjectSettings } from "../settings/project-settings";
import { ProjectSettingsStore } from "../settings/project-settings-store";

const JSON_FILE = "gitpagedocsconfig.json";
const SCRIPT_FILE = "gitpagedocsconfig.ts";
const CUSTOM = { docsDir: "docs", layoutsDir: "layouts" };

let projectDir: string;
let userDir: string;
const foldersFile = () => new ProjectFoldersFile(projectDir);
const store = () => new ProjectSettingsStore({ projectDir, userDir });
const write = (name: string, text: string) => writeFileSync(path.join(projectDir, name), text);
const read = (name: string) => readFileSync(path.join(projectDir, name), "utf8");
const has = (name: string) => existsSync(path.join(projectDir, name));

beforeEach(() => {
  projectDir = mkdtempSync(path.join(os.tmpdir(), "gpd-folders-"));
  userDir = mkdtempSync(path.join(os.tmpdir(), "gpd-user-"));
});
afterEach(() => {
  rmSync(projectDir, { recursive: true, force: true });
  rmSync(userDir, { recursive: true, force: true });
});

describe("ProjectFoldersFile", () => {
  it("is not created for the standard folders, which need no declaration", async () => {
    expect(await foldersFile().declare(DEFAULT_PROJECT_STRUCTURE)).toBeNull();
    expect(has(JSON_FILE)).toBe(false);
    expect(await foldersFile().read()).toBeNull();
  });

  it("declares the folders that are not the standard ones", async () => {
    expect(await foldersFile().declare({ docsDir: "docs", layoutsDir: "gitpagelayouts" })).toMatchObject({ file: JSON_FILE, created: true });
    expect(JSON.parse(read(JSON_FILE))).toEqual({ gitpagedocs: "docs" });
  });

  it("never replaces a declaration when the documentation is generated again", async () => {
    write(SCRIPT_FILE, 'export default { gitpagedocs: "mine" };');
    expect(await foldersFile().declare(CUSTOM)).toEqual({ file: SCRIPT_FILE, created: false, structure: { docsDir: "mine", layoutsDir: "gitpagelayouts" } });
    expect(has(JSON_FILE)).toBe(false);
  });

  it("reports a file that cannot be used", async () => {
    write(JSON_FILE, '{ "gitpagedocs": "../x" }');
    await expect(foldersFile().read()).rejects.toThrow(/gitpagedocsconfig\.json: .*folder inside the repository/);
  });
});

describe("ProjectSettingsStore with a project file", () => {
  it("takes the folders from the project file over the settings", async () => {
    await store().write({ ...createDefaultProjectSettings(), structure: { docsDir: "old", layoutsDir: "gitpagelayouts" } }, "user");
    write("gitpagedocsconfig.xml", "<c><gitpagedocs>docs</gitpagedocs><gitpagelayouts>layouts</gitpagelayouts></c>");
    expect((await store().read()).structure).toEqual(CUSTOM);
  });

  it("keeps the project file in step with the folders that are set", async () => {
    await store().write({ ...createDefaultProjectSettings(), structure: CUSTOM });
    expect(JSON.parse(read(JSON_FILE))).toEqual({ gitpagedocs: "docs", gitpagelayouts: "layouts" });

    await store().write(createDefaultProjectSettings());
    expect((await store().read()).structure).toEqual(DEFAULT_PROJECT_STRUCTURE);
  });

  it("keeps what else the project file holds", async () => {
    write(JSON_FILE, '{ "$schema": "x", "gitpagedocs": "docs" }');
    await store().write({ ...createDefaultProjectSettings(), structure: { docsDir: "site", layoutsDir: "gitpagelayouts" } });
    expect(JSON.parse(read(JSON_FILE))).toEqual({ $schema: "x", gitpagedocs: "site" });
  });

  it("keeps a layouts folder named on purpose, even when it is the standard one", async () => {
    write(JSON_FILE, '{ "gitpagedocs": "docs", "gitpagelayouts": "gitpagelayouts" }');
    await store().write({ ...createDefaultProjectSettings(), structure: { docsDir: "site", layoutsDir: "gitpagelayouts" } });
    expect(JSON.parse(read(JSON_FILE))).toEqual({ gitpagedocs: "site", gitpagelayouts: "gitpagelayouts" });
  });

  it("says that the named layouts folder cannot be used", async () => {
    write(JSON_FILE, '{ "gitpagedocs": "docs", "gitpagelayouts": "../layouts" }');
    await expect(foldersFile().read()).rejects.toThrow(/gitpagedocsconfig\.json: "gitpagelayouts" must be a folder inside the repository/);
  });

  it("asks for a script or XML file to be edited by hand, and saves nothing", async () => {
    write(SCRIPT_FILE, 'export default { gitpagedocs: "docs" };');
    const settings = { ...createDefaultProjectSettings(), structure: { docsDir: "site", layoutsDir: "gitpagelayouts" } };
    await expect(store().write(settings, "project")).rejects.toThrow(/gitpagedocsconfig\.ts.*change them there/);
    expect(await store().locate()).toBeNull();
  });

  it("creates the settings file with the folders of the project file", async () => {
    write(SCRIPT_FILE, 'export default { gitpagedocs: "docs", gitpagelayouts: "layouts" };');
    await store().ensure();
    expect(JSON.parse(read(".gitpagedocsconfig")).structure).toEqual(CUSTOM);
    expect(has(JSON_FILE)).toBe(false);
  });

  it("does not touch the project for settings saved to the user profile", async () => {
    await store().write({ ...createDefaultProjectSettings(), structure: CUSTOM }, "user");
    expect(has(JSON_FILE)).toBe(false);
  });
});
