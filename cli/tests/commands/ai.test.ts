import { existsSync } from "node:fs";
import path from "node:path";
import { ProviderError } from "@gitpagedocs/tools";
import { describe, expect, it } from "vitest";
import { CancelledError } from "../../src/errors";
import { FakeWeb } from "../support/fake-web";
import { RecordedPrograms } from "../support/recorded-programs";
import { ScriptedProvider } from "../support/scripted-provider";
import { readJson, readText } from "../support/temp-folder";
import { type Scene, run, testContext } from "../support/test-context";

const KEY = "sk-ant-test-0123456789abcdef";

const PLAN = JSON.stringify({ pages: [{ slug: "overview", title: "Overview", description: "What it is", sources: ["README.md", "src/"] }] });

function page(title: string, markdown: string): string {
  return `<doc-title>${title}</doc-title>\n<doc-description>About ${title}.</doc-description>\n<doc-page>\n${markdown}\n</doc-page>`;
}

function model(): ScriptedProvider {
  return new ScriptedProvider({
    "You plan the documentation": PLAN,
    "You write one page": page("Overview", "# Overview\n\nText."),
    "You translate one page": page("Visão geral", "# Visão geral\n\nTexto."),
  });
}

const PROJECT_FILES = {
  "README.md": "# Engine\nRuns things.",
  "package.json": '{"name":"engine","version":"2.1.0"}',
  "src/main.ts": "export function main() {}",
  "src/cli/run.ts": "export function run() {}",
  "lib/helper.ts": "export const helper = 1;",
};

const ANTHROPIC = { projects: [{ project: "my-project", provider: "Anthropic (Claude)", languages: ["en"] }] };

function scene(changes: Partial<Scene> = {}): Scene {
  return { config: ANTHROPIC, files: PROJECT_FILES, provider: model(), answers: { "Anthropic (Claude) API key:": KEY }, ...changes };
}

/** What the planner was shown: the list of the files that are documented. */
function plannedFrom(provider: ScriptedProvider): string {
  return provider.sent("You plan the documentation")[0].messages.at(-1)?.content ?? "";
}

describe("gitpagedocs ai", () => {
  const SETUP = {
    "AI provider:": "anthropic",
    "Model:": "claude-sonnet-5-5",
    "Languages (the first is the main one):": ["en", "pt"],
    "What to document": "src, README.md",
    "Folder of the site (inside the project):": "",
    "What the AI should know about the documentation you want:": "Write for newcomers.",
    "Anthropic (Claude) API key:": KEY,
  };

  it("asks what to document and how, then for the key, and writes the documentation", async () => {
    const context = await testContext(scene({ config: {}, answers: SETUP }));

    await run(context, "ai");

    expect(context.prompter.asked).toEqual([
      "AI provider:",
      "Model:",
      "Languages (the first is the main one):",
      "What to document (folders, files or GitHub addresses, separated by commas):",
      "Folder of the site (inside the project):",
      "What the AI should know about the documentation you want:",
      "Anthropic (Claude) API key:",
    ]);
    expect(await readText(context.cwd, "gitpagedocs/docs/versions/2.1.0/pt/md/overview.md")).toBe("# Visão geral\n\nTexto.\n");
    expect(context.provider.configs[0]).toMatchObject({ providerId: "anthropic", model: "claude-sonnet-5-5", apiKey: KEY });
    expect(context.out.text).toContain("Documenting my-project with Anthropic (Claude) · claude-sonnet-5-5.");
  });

  it("saves the answers as the settings of the project, and never the key", async () => {
    const context = await testContext(scene({ config: {}, answers: SETUP }));

    await run(context, "ai");

    const saved = await readText(context.homeDir, ".gitpagedocsconfig");
    expect(JSON.parse(saved).projects).toEqual([
      { project: "my-project", provider: "Anthropic (Claude)", model: "claude-sonnet-5-5", languages: ["en", "pt"], paths: ["src", "README.md"], outputDir: "gitpagedocs/config.json", contextPrompt: "Write for newcomers." },
    ]);
    expect(saved).not.toContain(KEY);
  });

  it("writes with the model that was typed, also when the defaults name another one", async () => {
    const config = { global: { provider: "Anthropic (Claude)", model: "claude-haiku-4-5" } };
    const context = await testContext(scene({ config, answers: { ...SETUP, "Model:": "claude-opus-5-5" } }));

    await run(context, "ai");

    expect(context.provider.configs[0]).toMatchObject({ model: "claude-opus-5-5" });
    expect((await readJson(context.homeDir, ".gitpagedocsconfig")).projects).toEqual([expect.objectContaining({ model: "claude-opus-5-5" })]);
  });

  it("documents only what was named: the model is not shown the rest of the project", async () => {
    const context = await testContext(scene({ config: {}, answers: SETUP }));

    await run(context, "ai");

    const shown = plannedFrom(context.provider);
    expect(shown).toContain("src/main.ts");
    expect(shown).toContain("README.md");
    expect(shown).not.toContain("lib/helper.ts");
  });

  it("writes with the saved settings and the key of the environment where nobody can answer", async () => {
    const context = await testContext(scene({ terminal: false, answers: {}, env: { ANTHROPIC_API_KEY: KEY } }));

    await run(context, "ai");

    expect(context.prompter.asked).toEqual([]);
    expect(context.provider.configs[0]).toMatchObject({ apiKey: KEY, model: "claude-opus-5-5" });
    expect(existsSync(path.join(context.cwd, "gitpagedocs/docs/versions/2.1.0/en/md/overview.md"))).toBe(true);
  });

  it("does not read the layouts of the project as sources, whatever their folder is called", async () => {
    const files = { ...PROJECT_FILES, "themes/config.json": '{ "layouts": [] }' };
    const context = await testContext(scene({ terminal: false, answers: {}, env: { ANTHROPIC_API_KEY: KEY }, files }));

    await run(context, "ai", "--layouts-dir", "themes");

    expect(plannedFrom(context.provider)).toContain("src/main.ts");
    expect(plannedFrom(context.provider)).not.toContain("themes/");
  });

  it("stops before anything is asked of the model when a script points the site to other folders", async () => {
    const files = { ...PROJECT_FILES, "gitpagedocsconfig.ts": 'export default { gitpagedocs: "manual" };' };
    const context = await testContext(scene({ terminal: false, answers: {}, env: { ANTHROPIC_API_KEY: KEY }, files }));

    await expect(run(context, "ai", "--output", "docs")).rejects.toThrow(/gitpagedocsconfig\.ts points the site to manual\//);

    expect(context.provider.requests).toEqual([]);
    expect(existsSync(path.join(context.cwd, "docs"))).toBe(false);
  });

  it("says how to give the provider and the key where nobody can answer", async () => {
    const withoutProvider = await testContext(scene({ terminal: false, config: {}, answers: {} }));
    const withoutKey = await testContext(scene({ terminal: false, answers: {} }));

    await expect(run(withoutProvider, "ai")).rejects.toThrow('No AI provider is set for my-project: run "gitpagedocs ai" in a terminal');
    await expect(run(withoutKey, "ai")).rejects.toThrow("Anthropic (Claude) needs a key: set ANTHROPIC_API_KEY for this run.");
  });
});

describe("gitpagedocs document", () => {
  it("writes from the saved settings and asks only for the key", async () => {
    const config = { projects: [{ ...ANTHROPIC.projects[0], paths: ["lib"] }] };
    const context = await testContext(scene({ config }));

    await run(context, "document");

    expect(context.prompter.asked).toEqual(["Anthropic (Claude) API key:"]);
    expect(plannedFrom(context.provider)).toContain("lib/helper.ts");
    expect(plannedFrom(context.provider)).not.toContain("src/main.ts");
  });

  it("asks for the key on every run: nothing of an earlier run is kept", async () => {
    const context = await testContext(scene({ config: { ...ANTHROPIC, config: { overwrite: true } } }));

    await run(context, "document");
    await run(context, "document");

    expect(context.prompter.asked).toEqual(["Anthropic (Claude) API key:", "Anthropic (Claude) API key:"]);
  });

  it.each([
    [["document", "repo"], "lib/helper.ts"],
    [["document:repo"], "lib/helper.ts"],
  ])("documents the whole project with %j, whatever paths the settings name", async (args, expected) => {
    const config = { projects: [{ ...ANTHROPIC.projects[0], paths: ["src"] }] };
    const context = await testContext(scene({ config }));

    await run(context, ...args);

    expect(plannedFrom(context.provider)).toContain(expected);
  });

  it.each([[["document", "file", "src/main.ts"]], [["document:file", "src/main.ts"]]])("documents one file with %j", async (args) => {
    const context = await testContext(scene());

    await run(context, ...args);

    expect(plannedFrom(context.provider)).toContain("src/main.ts");
    expect(plannedFrom(context.provider)).not.toContain("src/cli/run.ts");
  });

  it("asks which folder when document:folder is not given one", async () => {
    const context = await testContext(scene({ answers: { "Folder to document:": "src/cli", "Anthropic (Claude) API key:": KEY } }));

    await run(context, "document:folder");

    expect(plannedFrom(context.provider)).toContain("src/cli/run.ts");
    expect(plannedFrom(context.provider)).not.toContain("src/main.ts");
  });

  it("stops where the folder cannot be asked for, and on a scope it does not know", async () => {
    const context = await testContext(scene({ terminal: false, env: { ANTHROPIC_API_KEY: KEY } }));

    await expect(run(context, "document:folder")).rejects.toThrow("Name the folder to document: gitpagedocs document:folder <path>.");
    await expect(run(context, "document", "everything")).rejects.toThrow('Unknown scope "everything": use repo, file, folder.');
  });

  it("uses the provider and the model of the command line for this run only", async () => {
    const context = await testContext(scene({ answers: { "OpenAI API key:": "sk-openai-test" } }));

    await run(context, "document", "--provider", "openai", "--model", "gpt-test");

    expect(context.provider.configs[0]).toMatchObject({ providerId: "openai", model: "gpt-test", apiKey: "sk-openai-test" });
    expect((await readJson(context.homeDir, ".gitpagedocsconfig")).projects).toEqual(ANTHROPIC.projects);
  });

  it("reads a folder of a GitHub repository named in the paths", async () => {
    const web = new FakeWeb({
      "https://api.github.com/repos/Vidigal-code/git-page-docs/git/trees/main?recursive=1": JSON.stringify({
        tree: [
          { path: "cli/index.mjs", type: "blob", size: 20 },
          { path: "frontend/app.tsx", type: "blob", size: 20 },
        ],
        truncated: false,
      }),
      "https://raw.githubusercontent.com/Vidigal-code/git-page-docs/main/cli/index.mjs": "console.log('cli');",
    });
    const config = { projects: [{ ...ANTHROPIC.projects[0], paths: ["https://github.com/Vidigal-code/git-page-docs/tree/main/cli"] }] };
    const context = await testContext(scene({ config, web }));

    await run(context, "document");

    expect(plannedFrom(context.provider)).toContain("Vidigal-code/git-page-docs/cli/index.mjs");
    expect(plannedFrom(context.provider)).not.toContain("frontend/app.tsx");
  });

  it("publishes what it wrote with --push", async () => {
    const programs = new RecordedPrograms({
      "git remote get-url origin": "https://github.com/Vidigal-code/git-page-docs-example.git",
      "git diff --cached --quiet": new Error("there are staged changes"),
      "git branch --show-current": "main",
    });
    const context = await testContext(scene({ programs, files: { ...PROJECT_FILES, ".git/HEAD": "ref: refs/heads/main" }, answers: { "Anthropic (Claude) API key:": KEY, "GitHub Publish Path (optional):": "docs" } }));

    await run(context, "document", "--push");

    expect(context.programs.commands).toContain("git push -u origin main");
    expect(context.out.text).toContain("Site: https://vidigal-code.github.io/git-page-docs-example/docs/");
  });

  it("asks before replacing a version that is already written, and sends nothing to the provider when the answer is no", async () => {
    const context = await testContext(scene({ answers: { "Anthropic (Claude) API key:": KEY, "gitpagedocs/ already holds documentation": false } }));
    await run(context, "document");
    const sentBefore = context.provider.requests.length;

    await expect(run(context, "document")).rejects.toThrow(CancelledError);

    expect(context.prompter.asked.at(-1)).toBe("gitpagedocs/ already holds documentation: this run replaces version 2.1.0. A copy is kept first. Continue?");
    expect(context.provider.requests).toHaveLength(sentBefore);
  });

  it("keeps a copy of what it replaces and tells where", async () => {
    const context = await testContext(scene({ answers: { "Anthropic (Claude) API key:": KEY, "gitpagedocs/ already holds documentation": true } }));
    await run(context, "document");

    await run(context, "document");

    const copy = /Copy of what was replaced: (.+)/.exec(context.out.text)?.[1] ?? "";
    expect(copy.startsWith(path.join(context.homeDir, "backups", "my-project"))).toBe(true);
    expect(existsSync(path.join(copy, "gitpagedocs/docs/versions/2.1.0/en/md/overview.md"))).toBe(true);
    expect(existsSync(path.join(copy, "gitpagedocs/config.json"))).toBe(true);
  });

  it("stops before spending anything where nobody can agree to a replacement", async () => {
    const context = await testContext(scene({ terminal: false, env: { ANTHROPIC_API_KEY: KEY } }));
    await run(context, "document");
    const sentBefore = context.provider.requests.length;

    await expect(run(context, "document")).rejects.toThrow('Allow it with "gitpagedocs config set config.overwrite true"');
    expect(context.provider.requests).toHaveLength(sentBefore);
  });

  it("reports what the provider refused without the key, whatever the provider echoed", async () => {
    const provider = new ScriptedProvider({ "": new ProviderError(`401: the key ${KEY} is not valid`, { details: { status: 401 } }) });
    const context = await testContext(scene({ provider }));

    const failure = await run(context, "document").then(
      () => new Error("The command did not fail."),
      (caught: unknown) => caught as Error,
    );

    expect(failure).toBeInstanceOf(ProviderError);
    expect(failure.message).toContain("401");
    expect(failure.message).not.toContain(KEY);
    expect(existsSync(path.join(context.cwd, "gitpagedocs"))).toBe(false);
  });

  it("writes a line of the run to the log of the day, without the key", async () => {
    const context = await testContext(scene({ config: { ...ANTHROPIC, config: { logging: { level: "debug" } } } }));

    await run(context, "document");

    const log = await readText(context.homeDir, "logs/gitpagedocs-2026-12-19.log");
    expect(log).toContain("AI request answered");
    expect(log).not.toContain(KEY);
  });
});

describe("a provider that stops answering before the documentation is complete", () => {
  const PAGES = JSON.stringify({ pages: ["Overview", "Usage"].map((title) => ({ slug: title.toLowerCase(), title, description: "", sources: ["README.md"] })) });
  const NO_CREDIT = new ProviderError("402: no credit left", { details: { status: 402 } });
  const STOPPED = "The provider stopped answering before the documentation was complete: 402: no credit left";
  const QUESTION = "Write the documentation without it?";
  const PAGE = "gitpagedocs/docs/versions/2.1.0/en/md/overview.md";
  /** One request at a time, so the replies are given in the order they are written in. */
  const config = { ...ANTHROPIC, config: { overwrite: true, ai: { concurrency: 1 } } };

  /** The pages the model writes in turn; after them the provider has nothing more to say. */
  function writing(...pages: string[]): ScriptedProvider {
    return new ScriptedProvider({ "You plan the documentation": PAGES, "You write one page": [...pages.map((markdown) => page("Overview", markdown)), NO_CREDIT] });
  }

  it("writes and publishes nothing where nobody can say that an incomplete one will do", async () => {
    const context = await testContext(scene({ config, provider: writing("# Overview"), terminal: false, answers: {}, env: { ANTHROPIC_API_KEY: KEY } }));

    await expect(run(context, "document", "--push", "--owner", "ada", "--repo", "engine")).rejects.toThrow(`${STOPPED}\nNothing was written. This is missing:\n  - not written: Usage`);

    expect(existsSync(path.join(context.cwd, "gitpagedocs"))).toBe(false);
    expect(context.programs.changes).toEqual([]);
  });

  it("writes what there is when the person agrees, once told what is missing", async () => {
    const context = await testContext(scene({ config, provider: writing("# Overview"), answers: { "Anthropic (Claude) API key:": KEY, [QUESTION]: true } }));

    await run(context, "document");

    expect(context.out.notices).toContain(`${STOPPED}\n  This is missing:\n  - not written: Usage`);
    expect(context.prompter.asked.at(-1)).toBe(QUESTION);
    expect(await readText(context.cwd, PAGE)).toBe("# Overview\n");
    expect(context.out.text).toContain("Documentation 2.1.0 written to gitpagedocs/: 1 page in en (not written: Usage).");
    expect(await readText(context.homeDir, "logs/gitpagedocs-2026-12-19.log")).toContain('"complete":false');
  });

  it("leaves the documentation that was there as it is when the person does not", async () => {
    const context = await testContext(scene({ config, provider: writing("# Overview", "# Usage", "# Written again"), answers: { "Anthropic (Claude) API key:": KEY, [QUESTION]: false } }));
    await run(context, "document");

    await expect(run(context, "document")).rejects.toThrow(CancelledError);

    expect(await readText(context.cwd, PAGE)).toBe("# Overview\n");
    expect(existsSync(path.join(context.homeDir, "backups"))).toBe(false);
  });
});
