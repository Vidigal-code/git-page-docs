import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runConfig } from "../../presentation/commands/config-info";
import { runInfo } from "../../presentation/commands/info";
import type { CommandContext } from "../../presentation/commands/run-command";

let cwd: string;
let userDir: string;
let logged: string[];

const context = (...args: string[]): CommandContext => ({ argv: ["node", "gitpagedocs", ...args], args, pkgRoot: cwd, cwd });
const output = (): string => logged.join("\n");
const readJson = (relativePath: string) => JSON.parse(readFileSync(path.join(cwd, relativePath), "utf8"));
const settingsFile = (): string => path.join(cwd, ".gitpagedocsconfig");

function writeSite(docsDir = "gitpagedocs"): void {
  mkdirSync(path.join(cwd, docsDir, "langs"), { recursive: true });
  writeFileSync(path.join(cwd, docsDir, "config.json"), JSON.stringify({
    site: { name: "Docs", defaultLanguage: "en", theme: "kept", languages: { en: true, pt: { enabled: true, path: "gitpagedocs/langs/pt.json" } } },
    versionControl: { versions: [] },
  }));
  writeFileSync(path.join(cwd, docsDir, "langs", "en.json"), JSON.stringify({ langmenu: { en: "English", pt: "Portuguese", menuOpen: "Menu" }, translations: { footer: { label: "Project" } } }));
}

beforeEach(() => {
  cwd = mkdtempSync(path.join(os.tmpdir(), "gpd-config-"));
  userDir = mkdtempSync(path.join(os.tmpdir(), "gpd-user-"));
  vi.stubEnv("GITPAGEDOCS_CONFIG_DIR", userDir);
  logged = [];
  vi.spyOn(console, "log").mockImplementation((...parts: unknown[]) => { logged.push(parts.map(String).join(" ")); });
  process.exitCode = undefined;
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  process.exitCode = undefined;
  rmSync(cwd, { recursive: true, force: true });
  rmSync(userDir, { recursive: true, force: true });
});

describe("gitpagedocs config: settings", () => {
  it("shows the defaults and where the file will be created before anything is saved", async () => {
    await runConfig(context("config", "show"));
    expect(output()).toContain("Settings: defaults (no .gitpagedocsconfig yet)");
    expect(output()).toContain("structure.docsDir     : gitpagedocs");
    expect(output()).toContain("ai.provider           : (not set)");

    logged = [];
    await runConfig(context("config", "path"));
    expect(output()).toContain(`It will be created at: ${settingsFile()}`);
  });

  it("sets a value in the project file and reads it back", async () => {
    await runConfig(context("config", "set", "structure.docsDir", "documentation"));
    await runConfig(context("config", "set", "ai.provider", "ollama"));
    await runConfig(context("config", "set", "ai.model", "any", "model:latest"));
    await runConfig(context("config", "set", "ai.paths", "src,cli"));

    expect(readJson(".gitpagedocsconfig")).toMatchObject({
      version: 1,
      structure: { docsDir: "documentation", layoutsDir: "gitpagelayouts" },
      ai: { provider: "ollama", model: "any model:latest", paths: ["src", "cli"], outputDir: "documentation/docs" },
    });

    logged = [];
    await runConfig(context("config", "get", "ai.model"));
    expect(output()).toBe("any model:latest");
    expect(process.exitCode).toBeUndefined();
  });

  it("saves to the user profile on request and keeps using that file", async () => {
    await runConfig(context("config", "set", "structure.layoutsDir", "themes", "--user"));
    expect(existsSync(settingsFile())).toBe(false);
    expect(JSON.parse(readFileSync(path.join(userDir, ".gitpagedocsconfig"), "utf8")).structure.layoutsDir).toBe("themes");

    await runConfig(context("config", "set", "structure.docsDir", "docs"));
    expect(existsSync(settingsFile())).toBe(false);
  });

  it("explains a refused value, an unknown key and an unknown command without saving", async () => {
    await runConfig(context("config", "set", "structure.docsDir", "../outside"));
    expect(output()).toContain("must be a folder inside the project");
    expect(process.exitCode).toBe(1);
    expect(existsSync(settingsFile())).toBe(false);

    process.exitCode = undefined;
    await runConfig(context("config", "set", "nope", "x"));
    expect(output()).toContain('Unknown setting "nope"');
    await runConfig(context("config", "set", "ai.model", "x"));
    await runConfig(context("config", "set", "ai.model"));
    expect(output()).toContain("Give a value: gitpagedocs config set ai.model <value>");
    expect(output()).toContain("Set ai.provider first");
    await runConfig(context("config", "get"));
    await runConfig(context("config", "wrong"));
    expect(output()).toContain('Unknown config command "wrong"');
    expect(process.exitCode).toBe(1);
  });

  it("lists the keys", async () => {
    await runConfig(context("config", "keys"));
    expect(output()).toContain("ai.contextPrompt");
    expect(output()).toContain("Folder with config.json");
  });
});

describe("gitpagedocs config: languages", () => {
  it("lists the registered languages with their files", async () => {
    writeSite();
    await runConfig(context("config", "languages"));
    expect(output()).toContain("Languages of gitpagedocs/config.json (default: en)");
    expect(output()).toMatch(/en\s+on\s+gitpagedocs\/langs\/en\.json/);
    expect(output()).toMatch(/pt\s+on\s+gitpagedocs\/langs\/pt\.json/);
  });

  it("disables, points to another file and enables again, leaving the rest of the file alone", async () => {
    writeSite();
    await runConfig(context("config", "language", "pt", "off"));
    await runConfig(context("config", "language", "pt", "path", "gitpagedocs/traducao/pt.ts"));

    const config = readJson("gitpagedocs/config.json");
    expect(config.site.languages).toEqual({
      en: { enabled: true, path: "gitpagedocs/langs/en.json" },
      pt: { enabled: false, path: "gitpagedocs/traducao/pt.ts" },
    });
    expect(config.site.theme).toBe("kept");
    expect(config.versionControl).toEqual({ versions: [] });

    await runConfig(context("config", "language", "pt", "on"));
    expect(readJson("gitpagedocs/config.json").site.languages.pt.enabled).toBe(true);
  });

  it("adds a language with any name, creating its file from the default language", async () => {
    writeSite();
    await runConfig(context("config", "language", "Deutsch", "add"));
    await runConfig(context("config", "language", "it", "add", "i18n/italiano.json"));

    expect(readJson("gitpagedocs/config.json").site.languages.Deutsch).toEqual({ enabled: true, path: "gitpagedocs/langs/Deutsch.json" });
    expect(readJson("gitpagedocs/langs/Deutsch.json")).toEqual({
      langmenu: { en: "English", pt: "Portuguese", menuOpen: "Menu", Deutsch: "Deutsch" },
      translations: { footer: { label: "Project" } },
    });
    expect(readJson("i18n/italiano.json").langmenu.it).toBe("it");
    expect(output()).toContain("Created gitpagedocs/langs/Deutsch.json from gitpagedocs/langs/en.json");
  });

  it("never overwrites an existing language file and leaves a script file to its author", async () => {
    writeSite();
    mkdirSync(path.join(cwd, "i18n"));
    writeFileSync(path.join(cwd, "i18n", "fr.json"), '{"langmenu":{"fr":"Français"}}');
    await runConfig(context("config", "language", "fr", "add", "i18n/fr.json"));
    await runConfig(context("config", "language", "ja", "add", "i18n/ja.ts"));

    expect(readJson("i18n/fr.json")).toEqual({ langmenu: { fr: "Français" } });
    expect(existsSync(path.join(cwd, "i18n", "ja.ts"))).toBe(false);
    expect(output()).toContain("i18n/ja.ts was not created");
  });

  it("removes a language but not the default or the last enabled one", async () => {
    writeSite();
    await runConfig(context("config", "language", "en", "remove"));
    expect(output()).toContain('"en" is the default language');
    await runConfig(context("config", "language", "pt", "remove"));
    expect(Object.keys(readJson("gitpagedocs/config.json").site.languages)).toEqual(["en"]);
    await runConfig(context("config", "language", "en", "off"));
    expect(output()).toContain("only enabled language");
    expect(existsSync(path.join(cwd, "gitpagedocs", "langs", "en.json"))).toBe(true);
  });

  it("refuses unknown languages, bad names, bad files and a missing site configuration", async () => {
    await runConfig(context("config", "languages"));
    expect(output()).toContain("gitpagedocs/config.json was not found");

    writeSite();
    await runConfig(context("config", "language", "xx", "off"));
    expect(output()).toContain('Language "xx" is not registered. Registered languages: en, pt.');
    await runConfig(context("config", "language", "a/b", "add"));
    expect(output()).toContain("not accepted as a language name");
    await runConfig(context("config", "language", "fr", "add", "../fr.json"));
    expect(output()).toContain("not accepted as a language file");
    await runConfig(context("config", "language", "en", "add"));
    expect(output()).toContain("already registered");
    await runConfig(context("config", "language", "pt"));
    expect(output()).toContain("Usage: gitpagedocs config language <name> on|off|path|add|remove [file]");
    expect(Object.keys(readJson("gitpagedocs/config.json").site.languages)).toEqual(["en", "pt"]);
  });

  it("follows the docs folder of the settings", async () => {
    writeSite("documentation");
    await runConfig(context("config", "set", "structure.docsDir", "documentation"));
    await runConfig(context("config", "language", "es", "add"));
    // Paths in the configuration keep the standard folder name; the file is created in the real folder.
    expect(readJson("documentation/config.json").site.languages.es.path).toBe("gitpagedocs/langs/es.json");
    expect(readJson("documentation/langs/es.json").langmenu.es).toBe("es");
    expect(existsSync(path.join(cwd, "gitpagedocs"))).toBe(false);
  });

  it("reports a site configuration that is not valid JSON", async () => {
    mkdirSync(path.join(cwd, "gitpagedocs"));
    writeFileSync(path.join(cwd, "gitpagedocs", "config.json"), "{ broken");
    await runConfig(context("config", "languages"));
    expect(output()).toContain("gitpagedocs/config.json is not a valid JSON object");
    expect(process.exitCode).toBe(1);
  });
});

describe("gitpagedocs info", () => {
  it("describes the project, the structure and every command", async () => {
    await runInfo(context("info"));
    const text = output();
    for (const title of ["This project", "Folder structure", "Content types", "Languages", "Commands", "Settings keys", "AI commands"]) expect(text).toContain(title);
    expect(text).toContain("standard structure");
    expect(text).toContain("not generated yet");
    expect(text).toContain("routesMmd");
    expect(text).toContain("gitpagedocs config language <name>");
  });

  it("declares a custom structure when it is set, so the official site renders it", async () => {
    await runConfig(context("config", "set", "structure.docsDir", "docs"));
    expect(readJson("gitpagedocsconfig.json")).toEqual({ gitpagedocs: "docs" });
    logged = [];
    await runInfo(context("info", "project"));
    expect(output()).toContain("declared in gitpagedocsconfig.json - ");
    expect(output()).toContain("renders this repository");
  });

  it("says that an undeclared custom structure is rendered only by the project's own deploy", async () => {
    writeFileSync(settingsFile(), JSON.stringify({ version: 1, structure: { docsDir: "docs" } }));
    writeSite("docs");
    logged = [];
    await runInfo(context("info", "project"));
    expect(output()).toContain("custom structure - only the GitHub Pages deploy of this repository renders it");
    expect(output()).toContain("Docs folder   : docs/");
    expect(output()).not.toContain("not generated yet");
    expect(output()).not.toContain("Commands");
  });

  it("prints machine-readable topics and refuses an unknown topic", async () => {
    await runInfo(context("info", "commands", "--json"));
    const parsed = JSON.parse(output()) as { topics: { id: string; lines: string[] }[] };
    expect(parsed.topics.map((topic) => topic.id)).toEqual(["commands"]);
    expect(parsed.topics[0].lines.length).toBeGreaterThan(10);
    await expect(runInfo(context("info", "nope"))).rejects.toThrow(/Unknown topic "nope"\. Topics: project, structure/);
  });
});
