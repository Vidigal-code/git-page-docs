import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runCli } from "../../src/run";
import { FakeWeb } from "../support/fake-web";
import { RecordedPrograms } from "../support/recorded-programs";
import { ScriptedProvider } from "../support/scripted-provider";
import { readText } from "../support/temp-folder";
import { type TestContext, run, testContext } from "../support/test-context";

const KEY = "sk-ant-test-0123456789abcdef";
const LOG_OF_THE_DAY = "logs/gitpagedocs-2026-12-19.log";
const REGISTRY = "https://registry.npmjs.org/%40gitpagedocs/cli/latest";
const PLAN = JSON.stringify({ pages: [{ slug: "overview", title: "Overview", description: "What it is", sources: ["README.md"] }] });
const PAGE = "<doc-title>Overview</doc-title>\n<doc-description>About it.</doc-description>\n<doc-page>\n# Overview\n\nText.\n</doc-page>";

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
    const programs = new RecordedPrograms({
      "git remote get-url origin": "https://github.com/Ada/engine.git",
      "git diff --cached --quiet": new Error("there are staged changes"),
      "git branch --show-current": "main",
      "gh --version": "gh version 2.60.0",
    });
    const context = await testContext({ terminal: false, programs, files: { ".git/HEAD": "ref: refs/heads/main" } });

    await run(context, "--push", "--path", "docs");

    expect(await logOf(context)).toContain('INFO site published {"repository":"Ada/engine","branch":"main","url":"https://ada.github.io/engine/docs/","committed":true}');
  });

  it("notes a setting that was changed, and where the configuration went", async () => {
    const context = await testContext({ terminal: false });

    await run(context, "config", "set", "global.languages", "pt,en");

    expect(await logOf(context)).toContain('INFO setting changed {"key":"global.languages"}');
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

  it("keeps a failure out of the log when the level asks for less", async () => {
    const context = await testContext({ terminal: false, config: { config: { logging: { level: "error" } } } });

    await run(context);
    await runCli(context, ["models", "nope"]);

    expect(await logOf(context)).not.toContain("site written");
    expect(await logOf(context)).toContain("ERROR command failed");
  });
});
