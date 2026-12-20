import { describe, expect, it } from "vitest";
import { findConfigKey, listConfigKeys, readConfigKey, writeConfigKey } from "../../src/config/keys";
import { defaultConfig } from "../../src/config/model";
import { parseConfig } from "../../src/config/parse";
import { findProviderId, listProviderChoices, providerDisplayName, providerNeedsKey } from "../../src/config/providers";
import { outputDirOf, outputFolderOf, projectNameOf, resolveProjectSettings, withProject } from "../../src/config/resolve";

const FILE = "/home/ada/.gitpagedocs/.gitpagedocsconfig";

/** The structure the file is documented with. */
const DOCUMENTED = {
  global: {
    provider: "Anthropic (Claude)",
    languages: ["pt", "en", "es"],
    contextPrompt: "Write clear technical documentation for this project.",
  },
  projects: [
    { project: "git-page-docs-example", provider: "Anthropic (Claude)", languages: ["pt", "en"], paths: ["src"], outputDir: "gitpagedocs/config.json" },
    { project: "my-api-project", provider: "OpenAI", paths: ["src", "tests"], languages: ["pt", "en"], outputDir: "docs/api/config.json" },
    {
      project: "git-page-docs",
      provider: "Anthropic (Claude)",
      paths: ["https://github.com/Vidigal-code/git-page-docs/tree/main/cli", "https://github.com/Vidigal-code/git-page-docs/tree/main"],
      languages: ["pt", "en"],
      outputDir: "gitpagedocs/config.json",
    },
  ],
  config: {
    interactive: true,
    autoUpdate: true,
    versionControl: true,
    backup: true,
    overwrite: false,
    logging: { enabled: true, level: "info", outputDir: "logs" },
    documentation: { format: "markdown", includeExamples: true, includeDependencies: true, includeArchitecture: true, includeApiReference: true },
    ai: { temperature: 0.3, maxRetries: 3, timeout: 120000 },
  },
};

describe("parseConfig", () => {
  it("reads the documented structure as it is written, with the limits it leaves out at their defaults", () => {
    const { documentation, ai } = DOCUMENTED.config;

    expect(parseConfig(DOCUMENTED, FILE)).toEqual({
      ...DOCUMENTED,
      config: { ...DOCUMENTED.config, documentation: { ...documentation, maxPages: 12 }, ai: { ...ai, contextChars: 120000, concurrency: 3 } },
    });
  });

  it("keeps the default of every setting of config the file leaves out", () => {
    const parsed = parseConfig({ config: { overwrite: true, ai: { maxRetries: 0 } } }, FILE);

    expect(parsed.config).toEqual({ ...defaultConfig().config, overwrite: true, ai: { ...defaultConfig().config.ai, maxRetries: 0 } });
    expect(parsed.projects).toEqual([]);
  });

  it("reports every problem of a file at once, each under its key", () => {
    const written = {
      version: 1,
      global: { filePrefix: "ai-generated", provider: "Skynet" },
      projects: [{ project: "site", languages: ["pt", "fr"] }, { paths: ["src"] }],
      config: { ai: { timeout: "soon" }, logging: { level: "loud" } },
    };

    let message = "";
    try {
      parseConfig(written, FILE);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(FILE);
    for (const key of ["version:", "global.filePrefix:", "global.provider:", "projects[0].languages:", "projects[1].project:", "config.ai.timeout:", "config.logging.level:"]) {
      expect(message).toContain(key);
    }
  });

  it("reads Brazilian Portuguese by its own codes, and each language once", () => {
    const parsed = parseConfig({ global: { languages: ["pt", "br", "es"] }, projects: [{ project: "site", languages: ["PT-BR", "en"] }] }, FILE);

    expect(parsed.global.languages).toEqual(["pt", "es"]);
    expect(parsed.projects[0].languages).toEqual(["pt", "en"]);
  });

  it.each(["..", "a/b", " "])("refuses a project whose name could not name a folder: %j", (project) => {
    expect(() => parseConfig({ projects: [{ project }] }, FILE)).toThrow(/projects\[0\]\.project: expected the name of a folder/);
  });

  it("refuses a project that is listed twice", () => {
    expect(() => parseConfig({ projects: [{ project: "site" }, { project: "site" }] }, FILE)).toThrow(/"site" is listed twice/);
  });

  it("refuses a file that holds something other than an object", () => {
    expect(() => parseConfig([], FILE)).toThrow(/does not hold a configuration/);
  });
});

describe("resolveProjectSettings", () => {
  const config = parseConfig(DOCUMENTED, FILE);

  it("takes the entry of the project over global", () => {
    expect(resolveProjectSettings(config, "my-api-project")).toEqual({
      project: "my-api-project",
      providerId: "openai",
      model: undefined,
      baseUrl: undefined,
      languages: ["pt", "en"],
      paths: ["src", "tests"],
      outputFolder: "docs/api",
      contextPrompt: "Write clear technical documentation for this project.",
      layoutsFolder: "gitpagelayouts",
      publishPath: "",
    });
  });

  it("takes the model and the endpoint of global only for the provider they were saved with", () => {
    const local = { provider: "Ollama (local)", model: "llama3.2", baseUrl: "http://localhost:11434" };
    const settingsOf = (global: object, entry: object = {}): object => resolveProjectSettings(parseConfig({ global, projects: [{ project: "engine", ...entry }] }, FILE), "engine");

    expect(settingsOf(local)).toMatchObject({ providerId: "ollama", model: "llama3.2", baseUrl: "http://localhost:11434" });
    expect(settingsOf(local, { provider: "ollama", model: "qwen" })).toMatchObject({ providerId: "ollama", model: "qwen", baseUrl: "http://localhost:11434" });
    expect(settingsOf(local, { provider: "Anthropic (Claude)" })).toMatchObject({ providerId: "anthropic", model: undefined, baseUrl: undefined });
    expect(settingsOf({ baseUrl: "https://gateway.example" }, { provider: "Anthropic (Claude)" })).toMatchObject({ providerId: "anthropic", baseUrl: "https://gateway.example" });
  });

  it("documents the whole project into gitpagedocs when the project has no entry", () => {
    const settings = resolveProjectSettings(config, "unlisted");

    expect(settings).toMatchObject({ providerId: "anthropic", languages: ["pt", "en", "es"], paths: ["."], outputFolder: "gitpagedocs" });
  });

  it("names a project after its folder", () => {
    expect(projectNameOf("/work/git-page-docs-example/")).toBe("git-page-docs-example");
  });

  it("reads an output written as a folder or as the path of its config.json", () => {
    expect(outputFolderOf("gitpagedocs/config.json")).toBe("gitpagedocs");
    expect(outputFolderOf("docs\\frontend\\config.json")).toBe("docs/frontend");
    expect(outputFolderOf("docs/")).toBe("docs");
    expect(outputFolderOf("config.json")).toBe(".");
    expect(outputDirOf("docs/api")).toBe("docs/api/config.json");
  });

  it("adds a project, changes it and removes a setting set to undefined", () => {
    const added = withProject(defaultConfig(), "site", { provider: "OpenAI", paths: ["src"] });
    const changed = withProject(added, "site", { paths: undefined, languages: ["en"] });

    expect(added.projects).toEqual([{ project: "site", provider: "OpenAI", paths: ["src"] }]);
    expect(changed.projects).toEqual([{ project: "site", provider: "OpenAI", languages: ["en"] }]);
  });
});

describe("configuration keys", () => {
  it("names every setting of global, of the project and of config", () => {
    const keys = listConfigKeys().map((entry) => entry.key);

    expect(keys).toContain("global.provider");
    expect(keys).toContain("project.paths");
    expect(keys).toContain("config.logging.level");
    expect(keys).toContain("config.ai.timeout");
    expect(findConfigKey("config.documentation.includeApiReference").spec.kind).toBe("switch");
  });

  it("sets and reads a value of each kind", () => {
    let config = defaultConfig();
    config = writeConfigKey(config, { key: "global.provider", text: "anthropic" }, "site");
    config = writeConfigKey(config, { key: "project.paths", text: "src, tests ,https://github.com/o/r/tree/main" }, "site");
    config = writeConfigKey(config, { key: "config.overwrite", text: "yes" }, "site");
    config = writeConfigKey(config, { key: "config.ai.timeout", text: "30000" }, "site");
    config = writeConfigKey(config, { key: "config.logging.level", text: "debug" }, "site");

    expect(readConfigKey(config, "global.provider", "site")).toBe("anthropic");
    expect(readConfigKey(config, "project.paths", "site")).toEqual(["src", "tests", "https://github.com/o/r/tree/main"]);
    expect(readConfigKey(config, "project.paths", "another")).toBeUndefined();
    expect(config.config).toMatchObject({ overwrite: true, ai: { timeout: 30000 }, logging: { level: "debug" } });
  });

  it("removes a setting of global or of a project with an empty value", () => {
    let config = writeConfigKey(defaultConfig(), { key: "project.model", text: "claude-opus-5-5" }, "site");
    config = writeConfigKey(config, { key: "project.model", text: "" }, "site");
    config = writeConfigKey(config, { key: "global.contextPrompt", text: "" }, "site");

    expect(config.projects).toEqual([{ project: "site" }]);
    expect(config.global.contextPrompt).toBeUndefined();
  });

  it("refuses a value the setting cannot hold, and a key that does not exist", () => {
    const config = defaultConfig();

    expect(() => writeConfigKey(config, { key: "config.ai.temperature", text: "9" }, "site")).toThrow(/config\.ai\.temperature: expected a number from 0 to 2/);
    expect(() => writeConfigKey(config, { key: "config.backup", text: "maybe" }, "site")).toThrow(/expected true or false/);
    expect(() => writeConfigKey(config, { key: "config.backup", text: "" }, "site")).toThrow(/expected true or false/);
    expect(() => writeConfigKey(config, { key: "global.languages", text: "pt,fr" }, "site")).toThrow(/"fr" is not a language/);
    for (const publishPath of ["docs/api", ".", "..", "my docs"]) {
      expect(() => writeConfigKey(config, { key: "project.publishPath", text: publishPath }, "site")).toThrow(/project\.publishPath: expected one folder name/);
    }
    expect(() => readConfigKey(config, "ai.provider", "site")).toThrow(/Unknown setting "ai.provider"/);
  });
});

describe("providers", () => {
  it("shows Anthropic with the product it is known by", () => {
    expect(providerDisplayName("anthropic")).toBe("Anthropic (Claude)");
    expect(providerDisplayName("openai")).toBe("OpenAI");
    expect(listProviderChoices()).toHaveLength(14);
  });

  it("finds a provider by id, by name and by the name it is shown with", () => {
    expect(findProviderId("anthropic")).toBe("anthropic");
    expect(findProviderId("Anthropic")).toBe("anthropic");
    expect(findProviderId(" anthropic (claude) ")).toBe("anthropic");
    expect(findProviderId("OpenAI")).toBe("openai");
    expect(findProviderId("Skynet")).toBeUndefined();
  });

  it("knows which providers answer without a key", () => {
    expect(providerNeedsKey("anthropic")).toBe(true);
    expect(providerNeedsKey("ollama")).toBe(false);
  });
});
