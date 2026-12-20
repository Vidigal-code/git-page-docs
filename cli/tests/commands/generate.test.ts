import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { UsageError } from "../../src/errors";
import { RecordedPrograms } from "../support/recorded-programs";
import { inTurn } from "../support/scripted-prompter";
import { ScriptedProvider } from "../support/scripted-provider";
import { readJson, readText } from "../support/temp-folder";
import { type Scene, run, testContext } from "../support/test-context";

const KEY = "sk-ant-test-0123456789abcdef";
const SITE = "https://vidigal-code.github.io/git-page-docs-example/docs/";
const ORIGIN = { owner: "Vidigal-code", repo: "git-page-docs-example" };

const PLAN = JSON.stringify({
  pages: [
    { slug: "overview", title: "Visão geral", description: "O que é o projeto", sources: ["README.md"] },
    { slug: "usage", title: "Uso", description: "Como usar", sources: ["src/main.ts"] },
  ],
});

function page(title: string, markdown: string): string {
  return `<doc-title>${title}</doc-title>\n<doc-description>About ${title}.</doc-description>\n<doc-page>\n${markdown}\n</doc-page>`;
}

function model(): ScriptedProvider {
  return new ScriptedProvider({
    "You plan the documentation": PLAN,
    "You write one page": page("Visão geral", "# Visão geral\n\nTexto."),
    "You translate one page": page("Overview", "# Overview\n\nText."),
  });
}

const PROJECT_FILES = {
  "README.md": "# Engine\nRuns things.",
  "package.json": '{"name":"engine","version":"2.1.0"}',
  "src/main.ts": "export function main() {}",
};

/** A clone whose origin is the repository of the example. */
function clone(): RecordedPrograms {
  return new RecordedPrograms({
    "git remote get-url origin": "https://github.com/Vidigal-code/git-page-docs-example.git",
    "git diff --cached --quiet": new Error("there are staged changes"),
    "git branch --show-current": "main",
    "gh --version": "gh version 2.60.0",
  });
}

/** The answers of the flow the README shows, from the layouts to the publication. */
const FULL_FLOW = {
  "Layout source": "official",
  "GitHub owner (optional):": "Vidigal-code",
  "GitHub repo (optional):": "git-page-docs-example",
  "GitHub IA (optional):": "anthropic",
  "GitHub IA API-KEY (optional):": KEY,
  "GitHub Publish Path (optional):": "docs",
  "GitHub Publish (optional):": true,
};

function fullFlow(changes: Partial<Scene> = {}): Scene {
  return { config: { global: { languages: ["pt", "en"] } }, files: { ...PROJECT_FILES, ".git/HEAD": "ref: refs/heads/main" }, answers: FULL_FLOW, programs: clone(), provider: model(), ...changes };
}

async function filesUnder(folder: string): Promise<string[]> {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  return entries.filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name));
}

describe("gitpagedocs at a terminal", () => {
  it("asks for the layouts, the repository, the AI, its key and where to publish, in that order", async () => {
    const context = await testContext(fullFlow());

    await run(context);

    expect(context.prompter.asked).toEqual([
      "Layout source",
      "GitHub owner (optional):",
      "GitHub repo (optional):",
      "GitHub IA (optional):",
      "GitHub IA API-KEY (optional):",
      "GitHub Publish Path (optional):",
      "GitHub Publish (optional):",
    ]);
    expect(context.out.text).toContain("Git Page Docs\n  by Vidigal-code\n  https://github.com/Vidigal-code/git-page-docs");
  });

  it("writes the whole site with the model: the configuration, the languages, the icon and the pages of each language", async () => {
    const context = await testContext(fullFlow());

    await run(context);

    for (const file of ["config.json", "icon.svg", "langs/pt.json", "langs/en.json", "langs/es.json", "docs/versions/2.1.0/config.json"]) {
      expect(existsSync(path.join(context.cwd, "gitpagedocs", file)), file).toBe(true);
    }
    expect(await readText(context.cwd, "gitpagedocs/docs/versions/2.1.0/pt/md/overview.md")).toBe("# Visão geral\n\nTexto.\n");
    expect(await readText(context.cwd, "gitpagedocs/docs/versions/2.1.0/en/md/usage.md")).toBe("# Overview\n\nText.\n");
    const site = (await readJson(context.cwd, "gitpagedocs/config.json")).site as Record<string, unknown>;
    expect(site).toMatchObject({ name: "my-project", defaultLanguage: "pt" });
    expect(context.out.text).toContain("Documentation 2.1.0 written to gitpagedocs/: 2 pages in pt, en.");
  });

  it("publishes under the path that was answered and tells the address of the site", async () => {
    const context = await testContext(fullFlow());

    await run(context);

    const workflow = await readText(context.cwd, ".github/workflows/gitpagedocs-pages.yml");
    expect(workflow).toContain('GITPAGEDOCS_PATH: "docs"');
    expect(context.programs.commands).toEqual(
      expect.arrayContaining([
        "git -c core.safecrlf=false add -- gitpagedocs .github/workflows/gitpagedocs-pages.yml",
        "git -c core.safecrlf=false commit --quiet -m docs: publish the documentation site -- gitpagedocs .github/workflows/gitpagedocs-pages.yml",
        "git push -u origin main",
        "gh api -X PUT repos/Vidigal-code/git-page-docs-example/pages -f build_type=workflow",
      ]),
    );
    expect(context.prompter.notes).toContain(`Site address: ${SITE}`);
    expect(context.out.text).toContain(`Site: ${SITE}`);
  });

  it("gives the key to the provider and keeps it out of every file and of everything it prints", async () => {
    const context = await testContext(fullFlow());

    await run(context);

    expect(context.provider.configs.every((config) => config.apiKey === KEY && config.providerId === "anthropic")).toBe(true);
    const written = [...(await filesUnder(context.cwd)), ...(await filesUnder(context.homeDir))];
    for (const file of written) expect(await readFile(file, "utf-8"), file).not.toContain(KEY);
    expect(context.out.text + context.out.notices + context.prompter.notes.join("\n")).not.toContain(KEY);
  });

  it("remembers the provider and the publish path of the project, and never the key", async () => {
    const context = await testContext(fullFlow());

    await run(context);

    const config = await readJson(context.homeDir, ".gitpagedocsconfig");
    expect(config.projects).toEqual([{ project: "my-project", provider: "Anthropic (Claude)", publishPath: "docs" }]);
  });

  it("leaves behind the model and the endpoint that were saved for another provider", async () => {
    const entry = { project: "my-project", provider: "Ollama (local)", model: "llama3.2", baseUrl: "http://localhost:11434", publishPath: "docs" };
    const context = await testContext(fullFlow({ config: { global: { languages: ["pt", "en"] }, projects: [entry] } }));

    await run(context);

    expect(context.provider.configs[0]).toEqual({ providerId: "anthropic", model: "claude-opus-5-5", baseUrl: undefined, apiKey: KEY });
    expect((await readJson(context.homeDir, ".gitpagedocsconfig")).projects).toEqual([{ project: "my-project", provider: "Anthropic (Claude)", publishPath: "docs" }]);
  });

  it("writes the starting site when no AI is chosen, and sends nothing to a provider", async () => {
    const context = await testContext(fullFlow({ answers: { ...FULL_FLOW, "GitHub IA (optional):": "none", "GitHub Publish (optional):": false } }));

    await run(context);

    expect(context.prompter.asked).not.toContain("GitHub IA API-KEY (optional):");
    expect(context.provider.requests).toEqual([]);
    expect(context.startingSites).toEqual([expect.objectContaining({ localLayouts: false, repository: { owner: "Vidigal-code", repo: "git-page-docs-example" } })]);
    expect(context.out.text).toContain("Site written to gitpagedocs/ (config.json, langs/, docs/, icon.svg).");
    expect(context.programs.commands.some((command) => command.startsWith("git push"))).toBe(false);
  });

  it("writes the starting site when the key is left empty", async () => {
    const context = await testContext(fullFlow({ answers: { ...FULL_FLOW, "GitHub IA API-KEY (optional):": "", "GitHub Publish (optional):": false } }));

    await run(context);

    expect(context.provider.requests).toEqual([]);
    expect(context.startingSites).toHaveLength(1);
  });

  it("offers the repository of the git origin and the saved publish path, so Enter keeps them", async () => {
    const answers = { ...FULL_FLOW, "GitHub owner (optional):": "", "GitHub repo (optional):": "", "GitHub IA (optional):": "none", "GitHub Publish Path (optional):": "" };
    const config = { projects: [{ project: "my-project", publishPath: "docs" }] };
    const context = await testContext(fullFlow({ answers, config }));

    await run(context);

    expect(context.out.text).toContain(`Site: ${SITE}`);
  });

  it("asks only for what the command line leaves out", async () => {
    const context = await testContext(fullFlow({ answers: { "GitHub IA (optional):": "none" } }));

    await run(context, "--layoutconfig", "--owner", "Vidigal-code", "--repo", "git-page-docs-example", "--path", "docs", "--push");

    expect(context.prompter.asked).toEqual(["GitHub IA (optional):"]);
    expect(context.out.text).toContain("Layouts written to gitpagelayouts/.");
    expect(context.out.text).toContain(`Site: ${SITE}`);
  });

  it("asks nothing about publishing when the repository stays unknown", async () => {
    const answers = { "Layout source": "official", "GitHub owner (optional):": "", "GitHub repo (optional):": "", "GitHub IA (optional):": "none" };
    const context = await testContext({ config: {}, answers });

    await run(context);

    expect(context.prompter.asked).toEqual(["Layout source", "GitHub owner (optional):", "GitHub repo (optional):", "GitHub IA (optional):"]);
  });

  it("asks where the configuration is kept on the first run, and what can wait", async () => {
    const answers = { ...FULL_FLOW, "Folder where .gitpagedocsconfig is saved:": "", "Set the defaults of the AI documentation:": "later", "GitHub IA (optional):": "none", "GitHub Publish (optional):": false };
    const context = await testContext(fullFlow({ config: undefined, answers }));

    await run(context);

    expect(context.prompter.asked.slice(0, 3)).toEqual(["Folder where .gitpagedocsconfig is saved:", "Set the defaults of the AI documentation:", "Layout source"]);
    expect(context.prompter.notes[0]).toContain('Every answer can be changed later with "gitpagedocs config".');
    expect(existsSync(path.join(context.homeDir, ".gitpagedocsconfig"))).toBe(true);
  });

  it("refuses a repository name GitHub would not accept and asks again", async () => {
    const answers = { ...FULL_FLOW, "GitHub owner (optional):": inTurn("not a name", "Vidigal-code"), "GitHub IA (optional):": "none", "GitHub Publish (optional):": false };
    const context = await testContext(fullFlow({ answers }));

    await run(context);

    expect(context.prompter.rejected).toEqual(['Use letters, numbers, ".", "_" and "-".']);
  });
});

describe("gitpagedocs where nobody can answer", () => {
  it("writes the starting site and asks nothing: the layouts are the ones the site has, or the official ones", async () => {
    const context = await testContext({ terminal: false });

    await run(context);

    expect(context.prompter.asked).toEqual([]);
    expect(context.startingSites).toEqual([{ projectDir: context.cwd, packageDir: context.packageDir, folders: { docsFolder: "gitpagedocs", layoutsFolder: "gitpagelayouts" }, localLayouts: undefined, repository: undefined }]);
    expect(context.out.text).not.toContain("by Vidigal-code");
  });

  it.each([["--no-interactive"], ["--yes"], ["-y"]])("asks nothing at a terminal with %s", async (option) => {
    const context = await testContext({ config: {} });

    await run(context, option);

    expect(context.prompter.asked).toEqual([]);
    expect(context.startingSites).toHaveLength(1);
  });

  it.each([["-i"], ["--interactive"]])("asks at a terminal with %s even when the configuration turned the questions off", async (option) => {
    const answers = { "Layout source": "official", "GitHub owner (optional):": "", "GitHub repo (optional):": "", "GitHub IA (optional):": "none" };
    const context = await testContext({ config: { config: { interactive: false } }, answers });

    await run(context, option);

    expect(context.prompter.asked[0]).toBe("Layout source");
  });

  it("publishes with --push --owner --repo --path", async () => {
    const context = await testContext(fullFlow({ terminal: false, answers: {} }));

    await run(context, "--push", "--owner", "Vidigal-code", "--repo", "git-page-docs-example", "--path", "docs");

    expect(context.programs.commands).toContain("git push -u origin main");
    expect(context.out.text).toContain(`Site: ${SITE}`);
  });

  it("takes the repository of --push from the git origin", async () => {
    const context = await testContext(fullFlow({ terminal: false, answers: {} }));

    await run(context, "--push");

    expect(context.out.text).toContain("Site: https://vidigal-code.github.io/git-page-docs-example/");
  });

  it("stops when --push has no repository to publish to", async () => {
    const context = await testContext({ terminal: false });

    await expect(run(context, "--push")).rejects.toThrow(UsageError);
    await expect(run(context, "--push")).rejects.toThrow('pass "--owner <owner> --repo <repo>"');
  });

  it("generates the layouts in the folder --layouts-dir names with --layoutconfig", async () => {
    const context = await testContext({ terminal: false });

    await run(context, "--layoutconfig", "--layouts-dir", "themes");

    expect(context.startingSites).toEqual([expect.objectContaining({ localLayouts: true, folders: { docsFolder: "gitpagedocs", layoutsFolder: "themes" } })]);
    expect(await readJson(context.cwd, "gitpagedocsconfig.json")).toEqual({ gitpagedocs: "gitpagedocs", gitpagelayouts: "themes" });
  });

  it("refuses a publish path the site could not be served under", async () => {
    const context = await testContext({ terminal: false });

    await expect(run(context, "--push", "--owner", "ada", "--repo", "engine", "--path", "a/b")).rejects.toThrow('--path "a/b"');
  });
});

describe("the repository a site is written for, where nobody can answer", () => {
  it("is none for a site that is only written: the clone is not read, and the starting documentation keeps its own links", async () => {
    const context = await testContext({ terminal: false, programs: clone() });

    await run(context);

    expect(context.startingSites.map((site) => site.repository)).toEqual([undefined]);
  });

  it("is the one the command line names", async () => {
    const context = await testContext({ terminal: false, programs: clone() });

    await run(context, "--owner", "ada", "--repo", "engine");

    expect(context.startingSites.map((site) => site.repository)).toEqual([{ owner: "ada", repo: "engine" }]);
  });

  it("is the origin of the clone for a publication, which cannot do without one", async () => {
    const context = await testContext({ terminal: false, programs: clone(), files: { ".git/HEAD": "ref: refs/heads/main" } });

    await run(context, "--push");

    expect(context.startingSites.map((site) => site.repository)).toEqual([ORIGIN]);
    expect(context.out.text).toContain("Site: https://vidigal-code.github.io/git-page-docs-example/");
  });
});

describe("the repository of gitpagedocs --push at a terminal", () => {
  it("is asked for until it is named, since the publication needs it", async () => {
    const answers = { "Layout source": "official", "GitHub owner (optional):": inTurn("", "ada"), "GitHub repo (optional):": "engine", "GitHub IA (optional):": "none", "GitHub Publish Path (optional):": "" };
    const programs = new RecordedPrograms({ "git remote get-url origin": new Error("No such remote 'origin'"), "git branch --show-current": "main" });
    const context = await testContext({ config: {}, answers, programs, files: { ".git/HEAD": "ref: refs/heads/main" } });

    await run(context, "--push");

    expect(context.prompter.rejected).toEqual(["A name is needed."]);
    expect(context.startingSites.map((site) => site.repository)).toEqual([{ owner: "ada", repo: "engine" }]);
  });
});
