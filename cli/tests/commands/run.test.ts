import { mkdir } from "node:fs/promises";
import path from "node:path";
import { ProviderError } from "@gitpagedocs/tools";
import type { Command } from "commander";
import { describe, expect, it } from "vitest";
import { ConfigStore } from "../../src/config/store";
import { buildProgram } from "../../src/program";
import { runCli } from "../../src/run";
import { FakeWeb } from "../support/fake-web";
import { ScriptedProvider } from "../support/scripted-provider";
import { readText } from "../support/temp-folder";
import { type Scene, testContext } from "../support/test-context";

const KEY = "sk-ant-test-0123456789abcdef";
const REGISTRY = "https://registry.npmjs.org/%40gitpagedocs/cli/latest";
const HINT = 'Run "gitpagedocs help" to see the commands and options.';

function published(version: string): FakeWeb {
  return new FakeWeb({ [REGISTRY]: JSON.stringify({ version }) });
}

function chatting(changes: Partial<Scene> = {}): Scene {
  return {
    config: { global: { provider: "Anthropic (Claude)" } },
    provider: new ScriptedProvider({ "": "Hello." }),
    answers: { "Anthropic (Claude) API key:": KEY },
    ...changes,
  };
}

describe("the command line", () => {
  it("ends with 0 and nothing on the error output when a command does its work", async () => {
    const context = await testContext({ terminal: false });

    expect(await runCli(context, ["config", "path"])).toBe(0);

    expect(context.out.text.trim().endsWith(".gitpagedocsconfig")).toBe(true);
    expect(context.out.notices).toBe("");
  });

  it.each([[["help"]], [["--help"]], [["-h"]]])("lists the commands and the options with %j, and ends with 0", async (argv) => {
    const context = await testContext({ terminal: false });

    expect(await runCli(context, argv)).toBe(0);

    const help = context.out.text;
    for (const command of ["ai", "chat", "provider", "models", "document", "document:repo", "document:file", "document:folder", "password", "deploy", "pages", "docs", "config", "info", "doctor", "version", "update", "mcp", "setup"]) {
      expect(help, command).toMatch(new RegExp(`^  ${command}\\b`, "m"));
    }
    for (const option of ["--owner <owner>", "--repo <repo>", "--path <folder>", "--push", "--layoutconfig", "--layouts-dir <folder>", "--home", "-i, --interactive", "--no-interactive", "-y, --yes", "-v, --version"]) {
      expect(help, option).toContain(option);
    }
  });

  it("shows the help of one command", async () => {
    const context = await testContext({ terminal: false });

    expect(await runCli(context, ["help", "config"])).toBe(0);

    for (const command of ["show", "path [folder]", "keys", "get <key>", "set <key> <value>", "languages", "language <words...>", "clear"]) {
      expect(context.out.text, command).toContain(command);
    }
  });

  it.each([[["-v"]], [["--version"]], [["version"]]])("prints the version with %j and ends with 0", async (argv) => {
    const context = await testContext({ terminal: false });

    expect(await runCli(context, argv)).toBe(0);

    expect(context.out.text).toBe(`gitpagedocs 9.9.9 (node ${process.version})\n`);
  });

  it.each([
    [["nope"], `Unknown command "nope". ${HINT}`],
    [["config", "nope"], `Unknown config command "nope". ${HINT}`],
    [["document", "everything"], 'Unknown scope "everything": use repo, file, folder.'],
    [["--search", "true"], "--search belongs to --home."],
  ])("refuses %j in one line and ends with 1", async (argv, message) => {
    const context = await testContext({ terminal: false });

    expect(await runCli(context, argv)).toBe(1);

    expect(context.out.notices).toContain(`Error: ${message}`);
    expect(context.out.notices).not.toMatch(/\n\s+at /);
    expect(context.startingSites).toEqual([]);
  });

  it("refuses an option it does not know as every other mistake: one line that starts with Error and names it", async () => {
    const context = await testContext({ terminal: false });

    expect(await runCli(context, ["--nope"])).toBe(1);

    expect(context.out.notices.split("\n")[0]).toBe("Error: unknown option '--nope'");
    expect(context.out.notices).toContain(HINT);
    expect(context.startingSites).toEqual([]);
  });

  it("refuses a value an option does not take, and too many words for a command", async () => {
    const search = await testContext({ terminal: false });
    const words = await testContext({ terminal: false });

    expect(await runCli(search, ["--home", "--search", "maybe"])).toBe(1);
    expect(await runCli(words, ["doctor", "everything"])).toBe(1);

    expect(search.out.notices).toContain("Allowed choices are true, false");
    expect(words.out.notices).toContain("too many arguments for 'doctor'");
  });

  it("ends with 130 and one word when the person leaves a question", async () => {
    const context = await testContext({ config: {}, answers: { "Remove ": false } });

    expect(await runCli(context, ["config", "clear"])).toBe(130);

    expect(context.out.notices).toBe("Cancelled.");
  });

  it("reports a configuration that cannot be used, naming every problem", async () => {
    const context = await testContext({ terminal: false, config: { nope: true, config: { ai: { speed: 1 } } } });

    expect(await runCli(context, ["config", "show"])).toBe(1);

    expect(context.out.notices).toContain("cannot be used:");
    expect(context.out.notices).toContain("nope: this section does not exist");
    expect(context.out.notices).toContain("config.ai.speed: this setting does not exist");
  });

  it("reports what a provider refused in one line, without the key", async () => {
    const provider = new ScriptedProvider({ "": new ProviderError(`401: the key ${KEY} is not valid`, { details: { status: 401 } }) });
    const context = await testContext(chatting({ provider }));

    expect(await runCli(context, ["chat", "Hello"])).toBe(1);

    expect(context.out.notices).toContain("Error: 401: the key [redacted] is not valid");
    expect(context.out.notices).not.toContain(KEY);
  });

  it("reports a place the system does not let it write to in one line", async () => {
    const context = await testContext({ terminal: false, files: { plain: "" } });
    const store = new ConfigStore({ env: { GITPAGEDOCS_CONFIG_DIR: path.join(context.cwd, "plain") } });

    expect(await runCli({ ...context, store }, ["config", "set", "config.autoUpdate", "false"])).toBe(1);

    expect(context.out.notices).toMatch(/^Error: [A-Z]+: .*plain/);
    expect(context.out.notices).not.toMatch(/\n\s+at /);
  });

  it("shows where a failure that is not the person's doing came from", async () => {
    const context = await testContext({ terminal: false });
    context.mcp.start = async () => {
      throw new TypeError("the server broke");
    };

    expect(await runCli(context, ["mcp", "start"])).toBe(1);

    expect(context.out.notices).toMatch(/TypeError: the server broke\n\s+at /);
  });

  it("erases the key when the command ends, whether it worked or not", async () => {
    const worked = await testContext(chatting());
    const failed = await testContext(chatting({ provider: new ScriptedProvider({ "": new ProviderError("500", { details: { status: 400 } }) }) }));

    expect(await runCli(worked, ["chat", "Hello"])).toBe(0);
    expect(await runCli(failed, ["chat", "Hello"])).toBe(1);

    // Nothing is left to hide: the registry of the run holds no secret any more.
    expect(worked.secrets.redact(`key ${KEY}`)).toBe(`key ${KEY}`);
    expect(failed.secrets.redact(`key ${KEY}`)).toBe(`key ${KEY}`);
  });
});

describe("the commands and options the CLI keeps", () => {
  function find(program: Command, words: readonly string[]): Command | undefined {
    return words.reduce<Command | undefined>((command, word) => command?.commands.find((known) => known.name() === word), program);
  }

  it.each([
    ["ai"],
    ["chat"],
    ["provider"],
    ["models"],
    ["document"],
    ["document:repo"],
    ["document:file"],
    ["document:folder"],
    ["password"],
    ["deploy"],
    ["pages deploy"],
    ["pages actions"],
    ["docs"],
    ["config"],
    ["config show"],
    ["config path"],
    ["config keys"],
    ["config get"],
    ["config set"],
    ["config languages"],
    ["config language"],
    ["config clear"],
    ["info"],
    ["doctor"],
    ["version"],
    ["update"],
    ["mcp start"],
  ])("has gitpagedocs %s", async (line) => {
    const program = buildProgram(await testContext());

    expect(find(program, line.split(" "))?.description()).toBeTruthy();
  });

  it("takes every option before or after a command", async () => {
    const context = await testContext({ terminal: false, files: { "README.md": "# Engine" } });
    const program = buildProgram(context);

    await program.parseAsync(["doctor", "--owner", "ada", "--repo", "engine", "--path", "docs", "--push", "--layoutconfig", "--layouts-dir", "themes", "--no-interactive", "-y", "--home"], { from: "user" }).catch(() => undefined);

    expect(program.opts()).toMatchObject({ owner: "ada", repo: "engine", path: "docs", push: true, layoutconfig: true, layoutsDir: "themes", interactive: false, yes: true, home: true });
  });
});

describe("the notice of a newer version", () => {
  const NOTICE = 'gitpagedocs 10.0.0 was published (this is 9.9.9): run "gitpagedocs update" to see how to install it.';

  it("tells a person at the terminal on the error output, after the command", async () => {
    const context = await testContext({ web: published("10.0.0") });

    expect(await runCli(context, ["config", "path"])).toBe(0);

    expect(context.out.notices).toContain(NOTICE);
    expect(context.out.text).not.toContain("10.0.0");
  });

  it("is given once a day, when the registry is asked", async () => {
    const context = await testContext({ web: published("10.0.0") });

    await runCli(context, ["config", "path"]);
    await runCli(context, ["config", "path"]);

    expect(context.web.requested).toEqual([REGISTRY]);
    expect(context.out.notices.split(NOTICE)).toHaveLength(2);
    expect(JSON.parse(await readText(context.homeDir, "update-check.json"))).toEqual({ checkedAt: "2026-12-19T12:00:00.000Z" });
  });

  it("is given again a day later", async () => {
    const context = await testContext({ web: published("10.0.0") });
    await runCli(context, ["config", "path"]);
    context.now = () => new Date("2026-12-20T12:00:00.000Z");

    await runCli(context, ["config", "path"]);

    expect(context.web.requested).toEqual([REGISTRY, REGISTRY]);
    expect(context.out.notices.split(NOTICE)).toHaveLength(3);
  });

  it("is given, and the command ends well, where the answer cannot be kept", async () => {
    const context = await testContext({ web: published("10.0.0") });
    // A folder in the place of the note is refused on every system, whoever runs the test.
    await mkdir(path.join(context.homeDir, "update-check.json"), { recursive: true });

    expect(await runCli(context, ["config", "path"])).toBe(0);

    expect(context.out.notices).toContain(NOTICE);
  });

  it.each([
    ["the version in use is the newest", { web: published("9.9.9") }],
    ["config.autoUpdate is off", { web: published("10.0.0"), config: { config: { autoUpdate: false } } }],
    ["nobody is at the terminal", { web: published("10.0.0"), terminal: false }],
    ["the registry does not answer", { web: new FakeWeb({ [REGISTRY]: 503 }) }],
  ] satisfies [string, Scene][])("says nothing when %s", async (_reason, scene) => {
    const context = await testContext(scene);

    expect(await runCli(context, ["config", "path"])).toBe(0);

    expect(context.out.notices).toBe("");
  });

  it("does not ask the registry at all where it would not tell", async () => {
    const context = await testContext({ web: published("10.0.0"), terminal: false });

    await runCli(context, ["config", "path"]);

    expect(context.web.requested).toEqual([]);
  });

  it("leaves it to `update`, which tells it in its own words", async () => {
    const context = await testContext({ web: published("10.0.0") });

    expect(await runCli(context, ["update"])).toBe(0);

    expect(context.out.notices).toBe("");
    expect(context.out.text).toContain("Latest:    10.0.0");
  });

  it("never turns a command that worked into one that failed", async () => {
    const context = await testContext({ web: published("10.0.0"), config: { nope: true } });

    expect(await runCli(context, ["provider"])).toBe(0);

    expect(context.out.notices).toBe("");
  });
});
