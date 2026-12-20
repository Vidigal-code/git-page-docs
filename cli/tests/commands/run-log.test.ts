import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runCli } from "../../src/run";
import { FakeWeb } from "../support/fake-web";
import { RecordedPrograms } from "../support/recorded-programs";
import { ScriptedProvider } from "../support/scripted-provider";
import { readText, writeFiles } from "../support/temp-folder";
import { type TestContext, run, testContext } from "../support/test-context";

const KEY = "sk-ant-test-0123456789abcdef";
const LOG_OF_THE_DAY = "logs/gitpagedocs-2026-12-19.log";
const SITE = {
  "gitpagedocs/config.json": JSON.stringify({ site: { defaultLanguage: "en", supportedLanguages: ["en"] }, languages: { en: { path: "gitpagedocs/langs/en.json", enabled: true } } }),
  "gitpagedocs/langs/en.json": "{}",
};
const CLONE = { ".git/HEAD": "ref: refs/heads/main" };
const REGISTRY = "https://registry.npmjs.org/%40gitpagedocs/cli/latest";
const PLAN = JSON.stringify({ pages: [{ slug: "overview", title: "Overview", description: "What it is", sources: ["README.md"] }] });
const PAGE = "<doc-title>Overview</doc-title>\n<doc-description>About it.</doc-description>\n<doc-page>\n# Overview\n\nText.\n</doc-page>";

/** Git and the GitHub CLI in a clone of Ada/engine where everything that is asked of them works. */
function clone(): RecordedPrograms {
  return new RecordedPrograms({
    "git remote get-url origin": "https://github.com/Ada/engine.git",
    "git diff --cached --quiet": new Error("there are staged changes"),
    "git branch --show-current": "main",
    "gh --version": "gh version 2.60.0",
  });
}

function logOf(context: TestContext): Promise<string> {
  return readText(context.homeDir, LOG_OF_THE_DAY);
}

describe("the log of the day, at the level the configuration starts with", () => {
  it("notes the site that was written", async () => {
    const context = await testContext({ terminal: false });

    await run(context);

    expect(await logOf(context)).toBe('2026-12-19T12:00:00.000Z INFO site written {"project":"my-project","folder":"gitpagedocs"}\n');
  });

  it("notes the documentation a model wrote, and never the key", async () => {
    const context = await testContext({
      config: { projects: [{ project: "my-project", provider: "Anthropic (Claude)", languages: ["en"] }] },
      files: { "README.md": "# Engine", "package.json": '{"name":"engine","version":"2.1.0"}' },
      provider: new ScriptedProvider({ "You plan the documentation": PLAN, "You write one page": PAGE }),
      answers: { "Anthropic (Claude) API key:": KEY },
    });

    await run(context, "document");

    const log = await logOf(context);
    expect(log).toContain('INFO documentation written {"project":"my-project","provider":"anthropic","model":"claude-opus-5-5","version":"2.1.0","pages":1,"languages":["en"],"folder":"gitpagedocs","complete":true}');
    expect(log).not.toContain(KEY);
  });

  it("notes a publication, with where the site is", async () => {
    const context = await testContext({ terminal: false, programs: clone(), files: CLONE });

    await run(context, "--push", "--path", "docs");

    expect(await logOf(context)).toContain('INFO site published {"repository":"Ada/engine","branch":"main","url":"https://ada.github.io/engine/docs/","committed":true}');
  });

  it("notes a setting that was changed, and where the configuration went", async () => {
    const context = await testContext({ terminal: false });

    await run(context, "config", "set", "global.languages", "pt,en");

    expect(await logOf(context)).toContain('INFO setting changed {"key":"global.languages"}');
  });

  it("notes the settings of the project that were saved with the answers", async () => {
    const context = await testContext({ config: {}, provider: new ScriptedProvider({ "": ["Hello."] }), answers: { "AI provider:": "anthropic", "Anthropic (Claude) API key:": KEY } });

    await run(context, "chat", "Hello");

    const log = await logOf(context);
    expect(log).toContain('INFO project settings saved {"project":"my-project","settings":["provider"');
    expect(log).not.toContain(KEY);
  });

  it("notes the configuration the first questions saved", async () => {
    const context = await testContext({ answers: { "Folder where .gitpagedocsconfig is saved:": "", "Set the defaults of the AI documentation:": "later" } });

    await run(context, "setup");

    expect(await logOf(context)).toContain("INFO configuration saved ");
  });

  it("notes that the configuration was removed, where and if that configuration says so", async () => {
    const noted = await testContext({ terminal: false, config: { config: { logging: { outputDir: "notes" } } } });
    const silent = await testContext({ terminal: false, config: { config: { logging: { enabled: false } } } });

    await run(noted, "config", "clear");
    await run(silent, "config", "clear");

    expect(await readText(noted.homeDir, "notes/gitpagedocs-2026-12-19.log")).toContain("INFO configuration removed ");
    expect(existsSync(path.join(silent.homeDir, "logs"))).toBe(false);
  });

  it("notes a language of the site that was changed", async () => {
    const context = await testContext({ terminal: false, files: SITE });

    await run(context, "config", "language", "pt", "add");

    expect(await logOf(context)).toContain('INFO site language changed {"project":"my-project","language":"pt","action":"add"}');
  });

  it("notes that the documentation got a password, and neither the password nor the key that opens it", async () => {
    const password = "open sesame";
    const context = await testContext({ files: SITE, answers: { "Documentation password:": password, "Confirm the password:": password } });

    await run(context, "password");

    const log = await logOf(context);
    const privateKey = /Private key[^\n]*\n\n\s+(\S+)/.exec(context.out.text)?.[1];
    expect(log).toContain('INFO documentation protected {"project":"my-project","file":"gitpagedocs/config.json"}');
    expect(log).not.toContain(password);
    expect(privateKey).toMatch(/^[0-9a-f]{32,}$/);
    expect(log).not.toContain(privateKey);
  });

  it("notes the files whose managed regions changed, and nothing when none did", async () => {
    const context = await testContext({ terminal: false });

    await run(context, "docs");
    const first = await logOf(context);
    await run(context, "docs");

    expect(first).toContain('INFO managed regions written {"files":["README.md","CONTRIBUTING.md","SECURITY.md"]}');
    expect(await logOf(context)).toBe(first);
  });

  it("notes that GitHub Pages was set to be built by GitHub Actions", async () => {
    const context = await testContext({ terminal: false, programs: clone(), files: CLONE });

    await run(context, "pages", "actions");

    expect(await logOf(context)).toContain('INFO pages configured {"repository":"Ada/engine"}');
  });

  it("notes the home that was built", async () => {
    const programs = new RecordedPrograms({});
    const context = await testContext({ terminal: false, files: { "frontend/package.json": "{}" }, programs });
    programs.replies["npx next build frontend"] = () => {
      mkdirSync(path.join(context.cwd, "frontend/out"), { recursive: true });
      writeFileSync(path.join(context.cwd, "frontend/out/index.html"), "<html>home</html>");
      return "";
    };

    await run(context, "--home");

    expect(await logOf(context)).toContain('INFO home written {"folder":"gitpagedocshome"}');
  });

  it("notes why a command failed", async () => {
    const context = await testContext({ terminal: false });

    expect(await runCli(context, ["models", "nope"])).toBe(1);

    expect(await logOf(context)).toBe('2026-12-19T12:00:00.000Z ERROR command failed {"command":"models","reason":"\\"nope\\" is not a provider the CLI knows: run \\"gitpagedocs provider\\" to list them."}\n');
  });

  it("writes nothing for a command that only shows something", async () => {
    const context = await testContext({ terminal: false, web: new FakeWeb({ [REGISTRY]: JSON.stringify({ version: "9.9.9" }) }) });

    for (const argv of [["version"], ["info"], ["config", "show"], ["provider"], ["update"], ["doctor"]]) await runCli(context, argv);

    expect(existsSync(path.join(context.homeDir, "logs"))).toBe(false);
  });

  it("writes nothing when logging is off", async () => {
    const context = await testContext({ terminal: false, config: { config: { logging: { enabled: false } } } });

    await run(context);
    await runCli(context, ["models", "nope"]);

    expect(existsSync(path.join(context.homeDir, "logs"))).toBe(false);
  });

  it("says once that the log cannot be written, whatever the number of notes, and goes on", async () => {
    const context = await testContext({ terminal: false, programs: clone(), files: CLONE });
    await writeFiles(context.homeDir, { logs: "a file where the folder of the log should be" });

    await run(context, "--push", "--path", "docs");

    expect(context.out.notices.match(/The log could not be written/g)).toHaveLength(1);
    expect(context.out.text).toContain("Site: https://ada.github.io/engine/docs/");
  });

  it("keeps a failure out of the log when the level asks for less", async () => {
    const context = await testContext({ terminal: false, config: { config: { logging: { level: "error" } } } });

    await run(context);
    await runCli(context, ["models", "nope"]);

    expect(await logOf(context)).not.toContain("site written");
    expect(await logOf(context)).toContain("ERROR command failed");
  });
});
