import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_PROJECT_STRUCTURE,
  createDefaultProjectSettings,
  isProjectRelativeDir,
  parseProjectSettings,
  type ProjectSettings,
} from "../settings/project-settings";
import { SETTING_KEYS, getSetting, setSetting } from "../settings/setting-keys";
import { ProjectSettingsStore } from "../settings/project-settings-store";
import type { AiCliConfig } from "../ai/core/models/ai-cli-config";

const AI: AiCliConfig["ai"] = {
  provider: "openai", model: "gpt-4o-mini", paths: ["src"], languages: ["en"], outputDir: "gitpagedocs/docs", filePrefix: "ai-generated", contextPrompt: "",
};

describe("parseProjectSettings", () => {
  it("fills the standard structure when the file leaves it out", () => {
    expect(parseProjectSettings({ version: 1, ai: AI })).toEqual({ version: 1, structure: DEFAULT_PROJECT_STRUCTURE, ai: AI });
    expect(parseProjectSettings({ version: 1 })).toEqual(createDefaultProjectSettings());
    expect(DEFAULT_PROJECT_STRUCTURE).toEqual({ docsDir: "gitpagedocs", layoutsDir: "gitpagelayouts" });
  });

  it("keeps a custom structure and drops what it does not know", () => {
    const parsed = parseProjectSettings({
      version: 1, structure: { docsDir: "docs", layoutsDir: "design/layouts", other: 1 }, ai: { ...AI, apiKey: "never-stored" }, extra: true,
    });
    expect(parsed).toEqual({ version: 1, structure: { docsDir: "docs", layoutsDir: "design/layouts" }, ai: AI });
  });

  it("replaces a folder that leaves the project with the standard one", () => {
    const parsed = parseProjectSettings({ version: 1, structure: { docsDir: "../outside", layoutsDir: "/abs" } });
    expect(parsed?.structure).toEqual(DEFAULT_PROJECT_STRUCTURE);
  });

  it("rejects a file of another version or shape", () => {
    for (const raw of [null, "text", [], { version: 2 }, {}]) expect(parseProjectSettings(raw)).toBeNull();
  });

  it("leaves out an AI section without a supported provider", () => {
    expect(parseProjectSettings({ version: 1, ai: { provider: "unknown" } })).toEqual(createDefaultProjectSettings());
  });
});

describe("isProjectRelativeDir", () => {
  it("accepts folders inside the project only", () => {
    for (const dir of ["docs", "gitpagedocs", "a/b/c", "my-docs_2", ".docs"]) expect(isProjectRelativeDir(dir)).toBe(true);
    for (const dir of ["", " ", ".", "..", "../x", "a/../b", "/abs", "C:/x", "a\\b", "a//b", "a/", "https://x", "a b", 3]) {
      expect(isProjectRelativeDir(dir)).toBe(false);
    }
  });
});

describe("setting keys", () => {
  const settings: ProjectSettings = { ...createDefaultProjectSettings(), ai: AI };

  it("lists every editable key", () => {
    expect(SETTING_KEYS).toEqual([
      "structure.docsDir", "structure.layoutsDir",
      "ai.provider", "ai.model", "ai.baseUrl", "ai.paths", "ai.languages", "ai.outputDir", "ai.filePrefix", "ai.contextPrompt",
    ]);
  });

  it("reads a value as text", () => {
    expect(getSetting(settings, "structure.docsDir")).toBe("gitpagedocs");
    expect(getSetting(settings, "ai.paths")).toBe("src");
    expect(getSetting(settings, "ai.baseUrl")).toBe("");
    expect(getSetting(createDefaultProjectSettings(), "ai.model")).toBe("");
  });

  it("sets structure folders and moves the default AI output with the docs folder", () => {
    const moved = setSetting(settings, "structure.docsDir", "documentation");
    expect(moved.structure.docsDir).toBe("documentation");
    expect(moved.ai?.outputDir).toBe("documentation/docs");
    const custom = setSetting({ ...settings, ai: { ...AI, outputDir: "notes" } }, "structure.docsDir", "documentation");
    expect(custom.ai?.outputDir).toBe("notes");
    expect(settings.structure.docsDir).toBe("gitpagedocs");
  });

  it("sets AI values, creating the section from the provider", () => {
    const created = setSetting(createDefaultProjectSettings(), "ai.provider", "gemini");
    expect(created.ai).toMatchObject({ provider: "gemini", model: "gemini-2.5-flash", outputDir: "gitpagedocs/docs", languages: ["en", "pt", "es"] });
    expect(setSetting(created, "ai.model", "any-model-name").ai?.model).toBe("any-model-name");
    expect(setSetting(created, "ai.paths", " src , cli ,, ../other/src ").ai?.paths).toEqual(["src", "cli", "../other/src"]);
    expect(setSetting(created, "ai.languages", "pt,en").ai?.languages).toEqual(["pt", "en"]);
    expect(setSetting(created, "ai.baseUrl", "http://localhost:11434").ai?.baseUrl).toBe("http://localhost:11434");
    expect(setSetting(setSetting(created, "ai.baseUrl", "http://localhost:11434"), "ai.baseUrl", "").ai).not.toHaveProperty("baseUrl");
    expect(setSetting(settings, "ai.provider", "claude").ai?.model).toBe("claude-sonnet-4-6");
  });

  it("refuses invalid values with a message that says what is accepted", () => {
    expect(() => setSetting(settings, "structure.docsDir", "../x")).toThrow(/folder inside the project/);
    expect(() => setSetting(settings, "ai.provider", "nope")).toThrow(/openai, claude, gemini, ollama/);
    expect(() => setSetting(settings, "ai.languages", "pt,xx")).toThrow(/pt, en, es/);
    expect(() => setSetting(settings, "ai.model", " ")).toThrow(/cannot be empty/);
    expect(() => setSetting(settings, "ai.baseUrl", "ftp://x")).toThrow(/http/);
    expect(() => setSetting(createDefaultProjectSettings(), "ai.model", "x")).toThrow(/ai\.provider first/);
    expect(() => setSetting(settings, "nope" as never, "x")).toThrow(/Unknown setting/);
  });
});

describe("ProjectSettingsStore", () => {
  let projectDir: string;
  let userDir: string;
  const store = () => new ProjectSettingsStore({ projectDir, userDir });

  beforeEach(() => {
    projectDir = mkdtempSync(path.join(os.tmpdir(), "gpd-project-"));
    userDir = mkdtempSync(path.join(os.tmpdir(), "gpd-user-"));
  });
  afterEach(() => {
    rmSync(projectDir, { recursive: true, force: true });
    rmSync(userDir, { recursive: true, force: true });
  });

  it("has no file until one is written and then answers with the defaults", async () => {
    expect(await store().locate()).toBeNull();
    expect(await store().read()).toEqual(createDefaultProjectSettings());
  });

  it("writes to the project by default and reads it back", async () => {
    const settings = { ...createDefaultProjectSettings(), structure: { docsDir: "docs", layoutsDir: "layouts" } };
    const written = await store().write(settings);

    expect(written).toEqual({ scope: "project", path: path.join(projectDir, ".gitpagedocsconfig") });
    expect(JSON.parse(readFileSync(written.path, "utf8"))).toEqual(settings);
    expect(await store().read()).toEqual(settings);
    expect(await store().locate()).toEqual(written);
  });

  it("prefers the project file over the user file and keeps writing where the file is", async () => {
    await store().write({ ...createDefaultProjectSettings(), structure: { docsDir: "user-docs", layoutsDir: "gitpagelayouts" } }, "user");
    expect((await store().read()).structure.docsDir).toBe("user-docs");
    expect((await store().write(createDefaultProjectSettings())).scope).toBe("user");

    await store().write({ ...createDefaultProjectSettings(), structure: { docsDir: "project-docs", layoutsDir: "gitpagelayouts" } }, "project");
    expect((await store().read()).structure.docsDir).toBe("project-docs");
  });

  it("creates the default file once and never overwrites an existing one", async () => {
    expect(await store().ensure()).toEqual({ scope: "project", path: path.join(projectDir, ".gitpagedocsconfig") });
    writeFileSync(path.join(projectDir, ".gitpagedocsconfig"), JSON.stringify({ version: 1, structure: { docsDir: "kept", layoutsDir: "gitpagelayouts" } }));
    await store().ensure();
    expect((await store().read()).structure.docsDir).toBe("kept");
  });

  it("answers with the defaults for a file that is not valid, and reports it", async () => {
    writeFileSync(path.join(projectDir, ".gitpagedocsconfig"), "{ not json");
    expect(await store().read()).toEqual(createDefaultProjectSettings());
    expect(await store().isReadable()).toBe(false);
  });

  it("never writes a key, and removes the files on clear", async () => {
    const withKey = { ...createDefaultProjectSettings(), ai: { ...AI, apiKey: "secret" } } as never;
    const { path: file } = await store().write(withKey);
    expect(readFileSync(file, "utf8")).not.toContain("secret");

    await store().write(createDefaultProjectSettings(), "user");
    expect((await store().clear()).sort()).toEqual([file, path.join(userDir, ".gitpagedocsconfig")].sort());
    expect(await store().locate()).toBeNull();
    expect(await store().clear()).toEqual([]);
  });
});
