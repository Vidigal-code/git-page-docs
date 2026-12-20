import { existsSync } from "node:fs";
import path from "node:path";
import { LANGUAGE_BUNDLE_EXTENSIONS } from "@gitpagedocs/tools/i18n";
import { describe, expect, it } from "vitest";
import { CancelledError, UsageError } from "../../src/errors";
import { inTurn } from "../support/scripted-prompter";
import { readJson, tempFolder } from "../support/temp-folder";
import { run, testContext } from "../support/test-context";

const CONFIG = {
  global: { provider: "Anthropic (Claude)", languages: ["pt", "en", "es"], contextPrompt: "Write clear technical documentation for this project." },
  projects: [{ project: "my-project", provider: "OpenAI", paths: ["src", "tests"], languages: ["pt", "en"], outputDir: "docs/api/config.json" }],
};

const SITE = {
  "gitpagedocs/config.json": JSON.stringify({
    site: { name: "my-project", defaultLanguage: "en", languages: { en: { enabled: true, path: "gitpagedocs/langs/en.json" }, pt: { enabled: true, path: "gitpagedocs/langs/pt.json" } } },
    versionControl: { versions: [] },
  }),
  "gitpagedocs/langs/en.json": JSON.stringify({ langmenu: { en: "English", pt: "Portuguese" }, search: "Search" }),
};

async function languagesOf(projectDir: string): Promise<unknown> {
  return ((await readJson(projectDir, "gitpagedocs/config.json")).site as Record<string, unknown>).languages;
}

describe("gitpagedocs config show", () => {
  it("prints the defaults while there is no file, and says the file was not created yet", async () => {
    const context = await testContext({ terminal: false });

    await run(context, "config");

    expect(context.out.text).toContain(`Config: ${path.join(context.homeDir, ".gitpagedocsconfig")}  (not created yet: the defaults are shown)`);
    expect(context.out.text).toMatch(/interactive\s+true/);
    expect(existsSync(path.join(context.homeDir, ".gitpagedocsconfig"))).toBe(false);
  });

  it("prints global, the entry of the project, how the CLI behaves and what a run in this folder uses", async () => {
    const context = await testContext({ config: CONFIG });

    await run(context, "config", "show");

    const shown = context.out.text;
    expect(shown).toMatch(/global\n\s+provider\s+Anthropic \(Claude\)/);
    expect(shown).toMatch(/project my-project\n\s+provider\s+OpenAI/);
    expect(shown).toMatch(/ai\.timeout\s+120000/);
    expect(shown).toMatch(/In use for my-project\n\s+provider\s+OpenAI\n\s+model\s+\(not set\)\n\s+languages\s+pt, en\n\s+paths\s+src, tests\n\s+site folder\s+docs\/api/);
  });

  it("prints everything as JSON with --json", async () => {
    const context = await testContext({ config: CONFIG });

    await run(context, "config", "show", "--json");

    const shown = JSON.parse(context.out.text) as { file: string; exists: boolean; config: typeof CONFIG };
    expect(shown.exists).toBe(true);
    expect(shown.config.projects).toEqual(CONFIG.projects);
  });

  it("uses the entry --project-name names instead of the one of the folder", async () => {
    const config = { ...CONFIG, projects: [...CONFIG.projects, { project: "my-api-project", provider: "Ollama" }] };
    const context = await testContext({ config });

    await run(context, "config", "get", "project.provider", "--project-name", "my-api-project");

    expect(context.out.text).toBe("Ollama\n");
  });

  it("tells every problem of a file that cannot be used", async () => {
    const context = await testContext({ config: { version: 1, global: { languages: ["de"] } } });

    await expect(run(context, "config", "show")).rejects.toThrow(/version: this section does not exist[\s\S]*global\.languages: "de" is not a language of the site[\s\S]*Fix the file, or run "gitpagedocs config clear" to start again\./);
  });

  it.each(["", "  ", ".", "..", "a/b", "..\\up"])("refuses %j as the name of a project: its copies are kept in a folder of that name", async (name) => {
    const context = await testContext();

    await expect(run(context, "config", "set", "project.model", "x", "--project-name", name)).rejects.toThrow("expected the name of a folder, with no slash in it");

    expect(existsSync(path.join(context.homeDir, ".gitpagedocsconfig"))).toBe(false);
  });
});

describe("gitpagedocs config path", () => {
  it("prints where the file is", async () => {
    const context = await testContext();

    await run(context, "config", "path");

    expect(context.out.text).toBe(`${path.join(context.homeDir, ".gitpagedocsconfig")}\n`);
  });

  it("moves the file to the folder that is named and finds it there afterwards", async () => {
    const context = await testContext({ config: CONFIG });
    const documents = path.join(await tempFolder(), "Documents", "gitpagedocs");

    await run(context, "config", "path", documents);
    await run(context, "config", "get", "global.provider");

    expect(context.out.text).toContain(`The configuration is now in ${path.join(documents, ".gitpagedocsconfig")}`);
    expect(context.out.text).toContain("Anthropic (Claude)\n");
    expect(existsSync(path.join(context.homeDir, ".gitpagedocsconfig"))).toBe(false);
  });
});

describe("gitpagedocs config keys, get and set", () => {
  it("lists every setting of the three sections with what it holds", async () => {
    const context = await testContext();

    await run(context, "config", "keys");

    expect(context.out.text).toMatch(/global\.provider\s+AI provider, by name or id/);
    expect(context.out.text).toMatch(/project\.paths\s+Folders, files and addresses/);
    expect(context.out.text).toMatch(/config\.ai\.timeout\s+Milliseconds a provider may stay silent/);
  });

  it("saves a setting of the project of this folder and reads it back", async () => {
    const context = await testContext();

    await run(context, "config", "set", "project.paths", "https://github.com/Vidigal-code/git-page-docs/tree/main/cli, src");
    await run(context, "config", "get", "project.paths");

    expect((await readJson(context.homeDir, ".gitpagedocsconfig")).projects).toEqual([{ project: "my-project", paths: ["https://github.com/Vidigal-code/git-page-docs/tree/main/cli", "src"] }]);
    expect(context.out.text).toContain("https://github.com/Vidigal-code/git-page-docs/tree/main/cli, src\n");
  });

  it("takes Brazilian Portuguese by its own codes", async () => {
    const context = await testContext();

    await run(context, "config", "set", "project.languages", "BR, en, pt-BR");
    await run(context, "config", "get", "project.languages");

    expect((await readJson(context.homeDir, ".gitpagedocsconfig")).projects).toEqual([{ project: "my-project", languages: ["pt", "en"] }]);
    expect(context.out.text).toContain("pt, en\n");
  });

  it("saves how the CLI behaves", async () => {
    const context = await testContext();

    await run(context, "config", "set", "config.overwrite", "true");
    await run(context, "config", "set", "config.ai.timeout", "60000");

    expect((await readJson(context.homeDir, ".gitpagedocsconfig")).config).toMatchObject({ overwrite: true, ai: { timeout: 60000, temperature: 0.3 } });
  });

  it("removes a setting of global with an empty value", async () => {
    const context = await testContext({ config: CONFIG });

    await run(context, "config", "set", "global.provider", "");

    expect((await readJson(context.homeDir, ".gitpagedocsconfig")).global).toEqual({ languages: ["pt", "en", "es"], contextPrompt: CONFIG.global.contextPrompt });
  });

  it("refuses a value the setting cannot hold, and a setting that does not exist", async () => {
    const context = await testContext();

    await expect(run(context, "config", "set", "config.ai.timeout", "soon")).rejects.toThrow('config.ai.timeout: expected a number (got "soon").');
    await expect(run(context, "config", "set", "global.provider", "Skynet")).rejects.toThrow(UsageError);
    await expect(run(context, "config", "get", "ai.apiKey")).rejects.toThrow('Unknown setting "ai.apiKey".');
    expect(existsSync(path.join(context.homeDir, ".gitpagedocsconfig"))).toBe(false);
  });

  it("refuses a word that is no config command", async () => {
    const context = await testContext();

    await expect(run(context, "config", "sho")).rejects.toThrow('Unknown config command "sho".');
  });
});

describe("gitpagedocs config clear", () => {
  it("says there is nothing to clear without a file", async () => {
    const context = await testContext();

    await run(context, "config", "clear");

    expect(context.out.text).toContain("nothing to clear");
  });

  it("removes the file once the person agrees", async () => {
    const context = await testContext({ config: CONFIG, answers: { "Remove ": true } });

    await run(context, "config", "clear");

    expect(existsSync(path.join(context.homeDir, ".gitpagedocsconfig"))).toBe(false);
    expect(context.out.text).toContain("Configuration removed:");
  });

  it("keeps the file when the person does not agree", async () => {
    const context = await testContext({ config: CONFIG, answers: { "Remove ": false } });

    await expect(run(context, "config", "clear")).rejects.toThrow(CancelledError);
    expect(existsSync(path.join(context.homeDir, ".gitpagedocsconfig"))).toBe(true);
  });

  it("removes without asking with --yes, also a file that cannot be read", async () => {
    const context = await testContext({ config: "not a configuration" });

    await run(context, "config", "clear", "--yes");

    expect(existsSync(path.join(context.homeDir, ".gitpagedocsconfig"))).toBe(false);
  });
});

describe("gitpagedocs config languages and language", () => {
  it("lists the languages the site registers, with the default one", async () => {
    const context = await testContext({ files: SITE });

    await run(context, "config", "languages");

    expect(context.out.text).toContain("Languages of gitpagedocs/config.json (default: en)");
    expect(context.out.text).toMatch(/en\s+on\s+gitpagedocs\/langs\/en\.json\n\s+pt\s+on\s+gitpagedocs\/langs\/pt\.json/);
  });

  it("turns a language off and on again", async () => {
    const context = await testContext({ files: SITE });

    await run(context, "config", "language", "pt", "off");
    expect(await languagesOf(context.cwd)).toMatchObject({ pt: { enabled: false } });

    await run(context, "config", "language", "pt", "on");
    expect(await languagesOf(context.cwd)).toMatchObject({ pt: { enabled: true } });
  });

  it("adds a language and creates its file from the one of the default language", async () => {
    const context = await testContext({ files: SITE });

    await run(context, "config", "language", "de", "add");

    expect(await languagesOf(context.cwd)).toMatchObject({ de: { enabled: true, path: "gitpagedocs/langs/de.json" } });
    expect(await readJson(context.cwd, "gitpagedocs/langs/de.json")).toEqual({ langmenu: { en: "English", pt: "Portuguese", de: "de" }, search: "Search" });
    expect(context.out.text).toContain("Created gitpagedocs/langs/de.json from gitpagedocs/langs/en.json: translate its texts.");
  });

  it("points a language to another file and removes one", async () => {
    const context = await testContext({ files: SITE });

    await run(context, "config", "language", "pt", "path", "i18n/pt.ts");
    await run(context, "config", "language", "pt", "remove");

    expect(context.out.text).toMatch(/pt\s+on\s+i18n\/pt\.ts/);
    expect(await languagesOf(context.cwd)).toEqual({ en: { enabled: true, path: "gitpagedocs/langs/en.json" } });
  });

  it.each(LANGUAGE_BUNDLE_EXTENSIONS)("takes a language file that ends in %s, and names it when it refuses another one", async (extension) => {
    const context = await testContext({ files: SITE });

    await run(context, "config", "language", "pt", "path", `i18n/pt${extension}`);

    expect(await languagesOf(context.cwd)).toMatchObject({ pt: { path: `i18n/pt${extension}` } });
    await expect(run(context, "config", "language", "pt", "path", "i18n/pt.yaml")).rejects.toThrow(extension);
  });

  it("asks which language when the command line leaves the name out", async () => {
    const context = await testContext({ files: SITE, answers: { "Language to turn off:": "pt" } });

    await run(context, "config", "language", "off");

    expect(await languagesOf(context.cwd)).toMatchObject({ pt: { enabled: false } });
  });

  it("stops with the usage where the name cannot be asked for, and on words it cannot read", async () => {
    const context = await testContext({ files: SITE, terminal: false });

    await expect(run(context, "config", "language", "off")).rejects.toThrow("gitpagedocs config language [name] <on|off|path|add|remove> [file]");
    await expect(run(context, "config", "language", "pt", "sideways")).rejects.toThrow(UsageError);
  });

  it("keeps the last enabled language on, and says so", async () => {
    const context = await testContext({ files: SITE });

    await run(context, "config", "language", "pt", "off");

    await expect(run(context, "config", "language", "en", "off")).rejects.toThrow('"en" is the only enabled language and cannot be disabled.');
  });

  it("stops in a project that has no site yet", async () => {
    const context = await testContext();

    await expect(run(context, "config", "languages")).rejects.toThrow('gitpagedocs/config.json was not found: run "gitpagedocs" to write the site');
  });
});

describe("gitpagedocs config at a terminal", () => {
  it("changes settings through the menu, each one asked in the way its kind is answered", async () => {
    const answers = {
      "What do you want to configure?": inTurn("project", "config", "done"),
      "Settings of my-project:": inTurn("project.provider", "project.languages", "project.paths", "back"),
      "project.provider:": "Anthropic (Claude)",
      "project.languages:": ["pt", "en"],
      "project.paths:": "src, https://github.com/Vidigal-code/git-page-docs/tree/main",
      "Settings of config:": inTurn("config.overwrite", "config.logging.level", "config.ai.maxRetries", "back"),
      "config.overwrite:": true,
      "config.logging.level:": "debug",
      "config.ai.maxRetries:": inTurn("many", "5"),
    };
    const context = await testContext({ config: {}, answers });

    await run(context, "config");

    const saved = await readJson(context.homeDir, ".gitpagedocsconfig");
    expect(saved.projects).toEqual([{ project: "my-project", provider: "Anthropic (Claude)", languages: ["pt", "en"], paths: ["src", "https://github.com/Vidigal-code/git-page-docs/tree/main"] }]);
    expect(saved.config).toMatchObject({ overwrite: true, logging: { level: "debug" }, ai: { maxRetries: 5 } });
    expect(context.prompter.rejected).toEqual(["expected a number"]);
  });

  it("removes a setting of the project when a dash is typed for it", async () => {
    const answers = { "What do you want to configure?": inTurn("project", "done"), "Settings of my-project:": inTurn("project.outputDir", "back"), "project.outputDir:": "-" };
    const context = await testContext({ config: CONFIG, answers });

    await run(context, "config");

    expect((await readJson(context.homeDir, ".gitpagedocsconfig")).projects).toEqual([{ project: "my-project", provider: "OpenAI", paths: ["src", "tests"], languages: ["pt", "en"] }]);
  });

  it("moves the configuration to the folder that is answered", async () => {
    const documents = path.join(await tempFolder(), "Documents", "gitpagedocs");
    const answers = { "What do you want to configure?": inTurn("location", "done"), "Folder where .gitpagedocsconfig is saved:": documents };
    const context = await testContext({ config: CONFIG, answers });

    await run(context, "config");

    expect(await readJson(documents, ".gitpagedocsconfig")).toMatchObject({ global: CONFIG.global });
  });

  it("asks the questions of the first run when there is no configuration yet", async () => {
    const documents = path.join(await tempFolder(), "gitpagedocs");
    const answers = {
      "Folder where .gitpagedocsconfig is saved:": documents,
      "Set the defaults of the AI documentation:": "now",
      "AI provider that writes the documentation:": "anthropic",
      "Languages to document": ["pt", "en"],
      "What the AI should know about the documentation you want:": "Document the public API.",
      "What do you want to configure?": "done",
    };
    const context = await testContext({ answers });

    await run(context, "config");

    expect((await readJson(documents, ".gitpagedocsconfig")).global).toEqual({ provider: "Anthropic (Claude)", languages: ["pt", "en"], contextPrompt: "Document the public API." });
    expect(context.out.text).toContain(`Configuration saved to ${path.join(documents, ".gitpagedocsconfig")}`);
  });

  it("runs the questions of the first run again with setup", async () => {
    const answers = { "Folder where .gitpagedocsconfig is saved:": "", "Set the defaults of the AI documentation:": "later" };
    const context = await testContext({ config: CONFIG, answers });

    await run(context, "setup");

    expect(await readJson(context.homeDir, ".gitpagedocsconfig")).toMatchObject({ global: CONFIG.global, projects: CONFIG.projects });
  });

  it("tells where setup can be run when nobody can answer", async () => {
    const context = await testContext({ terminal: false });

    await expect(run(context, "setup")).rejects.toThrow("needs a terminal");
  });
});

describe("gitpagedocs config language, with the action written first", () => {
  it("turns a language off and on whichever of the two words comes first", async () => {
    const context = await testContext({ files: SITE });

    await run(context, "config", "language", "off", "pt");
    expect(await languagesOf(context.cwd)).toMatchObject({ pt: { enabled: false } });

    await run(context, "config", "language", "on", "pt");
    expect(await languagesOf(context.cwd)).toMatchObject({ pt: { enabled: true } });
  });

  it("takes the file after the name, in either order", async () => {
    const context = await testContext({ files: SITE });

    await run(context, "config", "language", "path", "pt", "i18n/pt.ts");

    expect(await languagesOf(context.cwd)).toMatchObject({ pt: { enabled: true, path: "i18n/pt.ts" } });
  });

  it("reads a language named like an action by its place: the name comes first", async () => {
    const context = await testContext({ files: SITE });

    await run(context, "config", "language", "on", "add");

    expect(await languagesOf(context.cwd)).toMatchObject({ on: { enabled: true, path: "gitpagedocs/langs/on.json" } });
  });
});
