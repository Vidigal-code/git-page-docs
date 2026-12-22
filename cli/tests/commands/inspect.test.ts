import path from "node:path";
import { LANGUAGE_BUNDLE_EXTENSIONS } from "@gitpagedocs/tools/i18n";
import { describe, expect, it } from "vitest";
import { UsageError } from "../../src/errors";
import { FakeWeb } from "../support/fake-web";
import { RecordedPrograms } from "../support/recorded-programs";
import { run, testContext } from "../support/test-context";

const REGISTRY = "https://registry.npmjs.org/%40gitpagedocs/cli/latest";

function published(version: string): FakeWeb {
  return new FakeWeb({ [REGISTRY]: JSON.stringify({ name: "@gitpagedocs/cli", version }) });
}

/** A machine with git and the GitHub CLI installed. */
function tools(): RecordedPrograms {
  return new RecordedPrograms({ "git --version": "git version 2.47.0", "gh --version": "gh version 2.60.0 (2026-01-01)\nhttps://github.com/cli/cli" });
}

const SITE = { "gitpagedocs/config.json": JSON.stringify({ site: { name: "my-project" }, versionControl: { versions: [] } }) };

describe("gitpagedocs provider and models", () => {
  it("lists the fourteen providers with the name they are configured by and their default model", async () => {
    const context = await testContext();

    await run(context, "provider");

    expect(context.out.text).toContain("AI providers (14):");
    expect(context.out.text).toMatch(/anthropic\s+Anthropic \(Claude\)\s+claude-opus-5-5/);
    expect(context.out.text).toContain("Detail: gitpagedocs provider <id>");
  });

  it("shows one provider: its models, what it can do and where its key comes from", async () => {
    const context = await testContext();

    await run(context, "provider", "Anthropic (Claude)");

    const shown = context.out.text;
    expect(shown).toContain("Anthropic (Claude) (anthropic)");
    expect(shown).toMatch(/default model\s+: claude-opus-5-5/);
    expect(shown).toMatch(/models\s+: .*claude-sonnet-5-5/);
    expect(shown).toMatch(/key\s+: asked at each run, or read from ANTHROPIC_API_KEY or CLAUDE_API_KEY; never saved/);
  });

  it("says that a provider on this machine needs no key", async () => {
    const context = await testContext();

    await run(context, "provider", "ollama");

    expect(context.out.text).toMatch(/key\s+: not needed/);
  });

  it("lists the models of one provider, marking the default one, or of all of them", async () => {
    const one = await testContext();
    const all = await testContext();

    await run(one, "models", "openai");
    await run(all, "models");

    expect(one.out.text).toMatch(/OpenAI \(openai\):\n(\s+- .+\n)*\s+- gpt-\S+ {2}\(default\)/);
    expect(one.out.text).not.toContain("Anthropic");
    expect(all.out.text).toContain("Anthropic (Claude) (anthropic):");
    expect(all.out.text).toContain("- claude-opus-5-5  (default)");
  });

  it("refuses a provider it does not know", async () => {
    const context = await testContext();

    await expect(run(context, "provider", "skynet")).rejects.toThrow('"skynet" is not a provider the CLI knows');
    await expect(run(context, "models", "skynet")).rejects.toThrow(UsageError);
  });
});

describe("gitpagedocs version", () => {
  it("prints the version of the CLI and of Node", async () => {
    const context = await testContext();

    await run(context, "version");

    expect(context.out.text).toBe(`gitpagedocs 9.9.9 (node ${process.version})\n`);
  });

  it.each([["-v"], ["--version"]])("prints the same line with %s", async (option) => {
    const context = await testContext();

    await expect(run(context, option)).rejects.toMatchObject({ exitCode: 0 });

    expect(context.out.text).toBe(`gitpagedocs 9.9.9 (node ${process.version})\n`);
  });
});

describe("gitpagedocs doctor", () => {
  it("passes on a machine with git, in a project whose site is in the current format", async () => {
    const context = await testContext({ programs: tools(), files: SITE, config: {} });

    await run(context, "doctor");

    const shown = context.out.text;
    expect(shown).toMatch(/\[ok\] node\s+v\d+/);
    expect(shown).toMatch(/\[ok\] git\s+git version 2\.47\.0/);
    expect(shown).toMatch(/\[ok\] gh \(optional\)\s+gh version 2\.60\.0 \(2026-01-01\)\n/);
    expect(shown).toMatch(/\[ok\] configuration\s+.*\.gitpagedocsconfig/);
    expect(shown).toMatch(/\[ok\] site\s+gitpagedocs\/config\.json/);
    expect(shown).toContain("All required checks passed.");
  });

  it("does not fail for what is optional or not there yet: the GitHub CLI, the configuration, the site", async () => {
    const programs = new RecordedPrograms({ "git --version": "git version 2.47.0", "gh --version": new Error("not found") });
    const context = await testContext({ programs });

    await run(context, "doctor");

    const shown = context.out.text;
    expect(shown).toMatch(/\[--\] gh \(optional\)\s+not found: it is only needed to set GitHub Pages up/);
    expect(shown).toMatch(/\[--\] configuration\s+not created yet: the defaults apply/);
    expect(shown).toMatch(/\[--\] site\s+not written yet: run "gitpagedocs"/);
    expect(shown).toContain("All required checks passed.");
  });

  it("fails without git, and tells what it is needed for", async () => {
    const context = await testContext({ programs: new RecordedPrograms({ "git --version": new Error("not found"), "gh --version": new Error("not found") }) });

    await expect(run(context, "doctor")).rejects.toThrow("1 check needs attention.");
    expect(context.out.text).toMatch(/\[x\] {2}git\s+not found: it is needed to publish the documentation/);
  });

  it("fails on a site written by an earlier version, naming what to do", async () => {
    const files = { "gitpagedocs/config.json": JSON.stringify({ site: { ThemeDefault: "aurora" }, VersionControl: { versions: [] } }) };
    const context = await testContext({ programs: tools(), files });

    await expect(run(context, "doctor")).rejects.toThrow("1 check needs attention.");
    expect(context.out.text).toMatch(/\[x\] {2}site\s+gitpagedocs\/config\.json uses names of an earlier version \(site\.ThemeDefault, VersionControl\): write the site again with "gitpagedocs"/);
  });

  it("fails on a configuration file that cannot be used, and on a declaration of folders that cannot be read", async () => {
    const context = await testContext({ programs: tools(), config: { nope: true }, files: { "gitpagedocsconfig.json": "{ not json" } });

    await expect(run(context, "doctor")).rejects.toThrow("2 checks need attention.");
    expect(context.out.text).toMatch(/\[x\] {2}configuration\s+.*cannot be used:\n\s+- nope: this section does not exist/);
    expect(context.out.text).toMatch(/\[x\] {2}project folders\s+/);
  });
});

describe("gitpagedocs update", () => {
  it("tells how to install a newer version that was published", async () => {
    const context = await testContext({ web: published("10.0.0") });

    await run(context, "update");

    expect(context.out.text).toContain("Installed: gitpagedocs 9.9.9  (@gitpagedocs/cli)");
    expect(context.out.text).toContain("Latest:    10.0.0");
    expect(context.out.text).toContain("npm i -g @gitpagedocs/cli@10.0.0");
  });

  it("says so when the installed version is the newest", async () => {
    const context = await testContext({ web: published("9.9.9") });

    await run(context, "update");

    expect(context.out.text).toContain("Already on the latest published version.");
    expect(context.out.text).not.toContain("npm i -g");
  });

  it("says the installed version is ahead of the published one, and gives no command that would go back", async () => {
    const context = await testContext({ web: published("9.9.8") });

    await run(context, "update");

    expect(context.out.text).toContain("Latest:    9.9.8");
    expect(context.out.text).toContain("This version is newer than the latest published one.");
    expect(context.out.text).not.toContain("Already on the latest published version.");
    expect(context.out.text).not.toContain("npm i -g");
  });

  it("still tells how to update when the registry cannot be reached", async () => {
    const context = await testContext({ web: new FakeWeb({ [REGISTRY]: 503 }) });

    await run(context, "update");

    expect(context.out.text).toContain("Latest:    unknown (the npm registry could not be reached)");
    expect(context.out.text).toContain("npm i -g @gitpagedocs/cli@latest");
  });

  it("asks the registry the environment names", async () => {
    const web = new FakeWeb({ "https://npm.example.com/%40gitpagedocs/cli/latest": JSON.stringify({ version: "9.9.10" }) });
    const context = await testContext({ web, env: { npm_config_registry: "https://npm.example.com/" } });

    await run(context, "update");

    expect(context.out.text).toContain("Latest:    9.9.10");
  });
});

describe("gitpagedocs info", () => {
  it("describes the project, the files, the commands and the settings", async () => {
    const context = await testContext({ files: SITE, config: {} });

    await run(context, "info");

    const shown = context.out.text;
    expect(shown).toContain("This project");
    expect(shown).toMatch(/Configuration\s+: .*\.gitpagedocsconfig/);
    expect(shown).toMatch(/Docs folder\s+: gitpagedocs\/ {2}\(config\.json, langs\/, docs\/, icon\.svg\)\n/);
    expect(shown).toContain("gitpagedocs config set <key> <value>");
    expect(shown).toMatch(/config\.ai\.timeout\s+Milliseconds a provider may stay silent/);
    expect(shown).toContain("The key of a provider is asked at each run, or read from its environment variable; it is never written to a file.");
  });

  it("says that the site was not written yet", async () => {
    const context = await testContext();

    await run(context, "info", "project");

    expect(context.out.text).toContain('not written yet: run "gitpagedocs"');
    expect(context.out.text).not.toContain("Content types");
  });

  it("gives one topic as JSON for a program to read", async () => {
    const context = await testContext();

    await run(context, "info", "commands", "--json");

    const { topics } = JSON.parse(context.out.text) as { topics: { id: string; title: string; lines: string[] }[] };
    expect(topics.map((topic) => topic.id)).toEqual(["commands"]);
    expect(topics[0].lines.join("\n")).toContain("gitpagedocs document");
  });

  it("names every kind of language file the site reads", async () => {
    const context = await testContext();

    await run(context, "info", "languages");

    expect(LANGUAGE_BUNDLE_EXTENSIONS.filter((extension) => !context.out.text.includes(extension))).toEqual([]);
  });

  it("tells where the JSON context of a documentation is and what writes it", async () => {
    const context = await testContext();

    await run(context, "info", "structure");
    await run(context, "info", "ai");

    expect(context.out.text).toContain("gitpagedocs/docs/versions/<version>/<language>/jsoncontext/contextjsondocs.json is the JSON context");
    expect(context.out.text).toContain('"gitpagedocs context" writes it again');
    expect(context.out.text).toContain("site.jsonContext");
  });

  it("names the topics when asked for one it does not have", async () => {
    const context = await testContext();

    await expect(run(context, "info", "nope")).rejects.toThrow('Unknown topic "nope". Topics: project, structure, content, languages, commands, settings, ai.');
  });

  it("follows the folders the project declares", async () => {
    const context = await testContext({ files: { "gitpagedocsconfig.json": '{ "gitpagedocs": "docs" }', "docs/config.json": SITE["gitpagedocs/config.json"] } });

    await run(context, "info", "project");

    expect(context.out.text).toMatch(/Docs folder\s+: docs\//);
    expect(context.out.text).toContain("declared in gitpagedocsconfig.json");
    expect(path.isAbsolute(context.cwd)).toBe(true);
  });
});

describe("gitpagedocs info commands", () => {
  it("lists the options a person uses, not the ones the install uses", async () => {
    const context = await testContext();

    await run(context, "info", "commands");

    expect(context.out.text).toMatch(/gitpagedocs setup\s{2,}ask the questions of the first run again/);
    expect(context.out.text).toContain("gitpagedocs config show [--json]");
    expect(context.out.text).not.toContain("--first-run");
  });
});
